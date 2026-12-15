"""Armory parts kit for the CAD rifle: stage-os/public/assets/models/ar15_cad_parts.glb + src/armoryCadParts.json.

Outside parts only. Every node is a swap-in for one slot of ar15_cad.glb, or an add-on.

  Blender -b --factory-startup --python build_kit.py -- <base glb> <old ar15_parts.glb> <fin parts glb> <out glb> <out json> [m4a1|dd] [furniture glb] [waffle ten-round STL] [FOSSCAD brake STL]

Profiles: m4a1 = ar15_cad.glb (M4A1, kit ar15_cad_parts.glb); dd = ar15_dd.glb (the civilian AR-15 from the
Deterrence Dispensed reference set, kit ar15_dd_parts.glb). Both share one frame, so only the lug cut differs.
Barrel lengths are absolute: a 14.5 in barrel ends where the M4A1's does, whatever the base barrel is.

Built from the CAD rifle itself:
  barrel.14_5 / barrel.16 / barrel.20  the CAD barrel (14.5 in) without its bayonet lug, lengthened ahead of the front sight
  frontSight.lug                       the bayonet lug cut from the CAD front sight
  stock.featureless                    the CAD collapsible stock, lever removed, cross pin + weld plate (pinned)
From Waffle Mag 2.0 by Spooky (original AR magazine model by Ivan), when the STL is given:
  magazine.10                          AR Ten Round Mag Body (else: the CAD magazine with 0.7 dm taken out)
  grip.fin                             from build_fin.py
From build_furniture.py (smooth; carry handle traced from the forging drawing), when the furniture glb is given:
  stock.fixedA2, carryHandle.a2, stock.fin (spare)
Carried over from the old low-poly kit (ar15_parts.glb), moved into the CAD frame:
  muzzle.threadProtector (and the three parts above when no furniture glb is given)
Made here: magLock.block (a box over the magazine release button); muzzle.brakePinned (the brake plus a weld spot).
The base muzzle (A2 birdcage) is the flash hider, so it has no variant.
"""
import bpy, bmesh, sys, json
import numpy as np
from mathutils import Matrix

args = sys.argv[sys.argv.index('--') + 1:]
cad_glb, old_glb, fin_glb, out_glb, out_json = args[:5]
PROFILE = args[5] if len(args) > 5 else 'm4a1'
FURNITURE = args[6] if len(args) > 6 else ''  # build_furniture.py output; empty = old low-poly parts
WAFFLE10 = args[7] if len(args) > 7 else ''  # Waffle ten-round body STL (mm); empty = cut CAD magazine
BRAKE = args[8] if len(args) > 8 else ''  # FOSSCAD 5.56 muzzle brake STL (cm); empty = old blocky brake
INCH = 0.254  # decimetres
M4A1_MUZZLE_REAR = -5.4283  # rear of the birdcage on the 14.5 in M4A1 barrel
LUG_TESTS = {
    # forward spike + lug body under the front sight; the rear loop is the sling swivel
    'm4a1': lambda c: abs(c.y) < 0.11 and ((c.x < -4.03 and c.z < -0.125) or (-4.32 < c.x < -4.19 and c.z < -0.095)),
    # one block under the front of the sight: x -4.29..-4.10, z -0.09..-0.21
    'dd': lambda c: abs(c.y) < 0.11 and ((-4.30 < c.x < -4.20 and c.z < -0.095) or (-4.20 <= c.x < -4.10 and c.z < -0.115)),
}

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def load(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    objs = {}
    for o in set(bpy.data.objects) - before:
        if o.type == 'MESH':
            o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
            objs[o.name] = o
    return objs

def verts(o):
    a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)

def set_verts(o, a):
    o.data.vertices.foreach_set('co', a.ravel()); o.data.update()

def copy(o, name):
    c = o.copy(); c.data = o.data.copy(); c.name = c.data.name = name
    bpy.context.collection.objects.link(c); return c

def split_faces(o, test, name):
    """Move the faces whose centre passes `test` from o into a new object."""
    c = copy(o, name)
    for obj, keep in ((o, False), (c, True)):
        bm = bmesh.new(); bm.from_mesh(obj.data)
        drop = [f for f in bm.faces if bool(test(f.calc_center_median())) != keep]
        bmesh.ops.delete(bm, geom=drop, context='FACES')
        bm.to_mesh(obj.data); bm.free()
    return c

clear()
cad = load(cad_glb)
base = {k.split('.')[0]: v for k, v in cad.items()}
for k in list(cad):
    base[k].name = 'cad_' + k
old = load(old_glb)
for k, o in old.items():
    o.name = o.data.name = 'old_' + k  # free the names for the new nodes
fin = load(fin_glb)
for o in fin.values():
    o.name = o.data.name = 'fin_src'
out = {}

# Bayonet lug: the forward spike and the lug body under the front sight (the rear loop is the sling swivel, kept).
barrel = base['barrel']
lug = split_faces(barrel, LUG_TESTS[PROFILE], 'frontSight.lug')
out['frontSight.lug'] = (lug, 'add')

# Barrels: stretch the constant-diameter tube ahead of the front sight; the muzzle moves with the end.
CUT = -4.45
muzzle_rear = verts(base['muzzle'])[:, 0].max()
attach = {}
# A 20 in barrel has the rifle-length gas system: the front sight sits 5 in further forward than on a carbine.
# Everything ahead of SIGHT_REAR (the sight, its swivel, the tube to the muzzle) moves forward by RIFLE_GAS;
# the bare tube between the handguard and the sight stretches to fill the gap.
SIGHT_REAR = -3.69  # just behind the front sight on both models (sight base starts at x -3.70)
RIFLE_GAS = 5 * INCH
for name, inches in (('barrel.14_5', 14.5), ('barrel.16', 16), ('barrel.20', 20)):
    b = copy(barrel, name); target = M4A1_MUZZLE_REAR - (inches - 14.5) * INCH; d = muzzle_rear - target
    gas = RIFLE_GAS if inches >= 19 else 0.0
    a = verts(b); x = a[:, 0].copy()
    a[x < SIGHT_REAR, 0] -= gas
    a[x < CUT, 0] -= d - gas
    set_verts(b, a)
    out[name] = (b, 'barrel'); attach[name] = [round(float(target), 4), 0.0, 0.0]
# Rifle-length handguard for the 20 in barrel: the front end cap moves forward with the sight, the ribbed
# body stretches between the end cap and the delta ring, and the delta ring stays put.
CAP_REAR, RING_FRONT = -3.66, -2.07
h = copy(base['shroud'], 'shroud.rifle'); a = verts(h); x = a[:, 0].copy()
body = (x >= CAP_REAR) & (x < RING_FRONT)
a[x < CAP_REAR, 0] -= RIFLE_GAS
a[body, 0] = RING_FRONT + (x[body] - RING_FRONT) * (RING_FRONT - CAP_REAR + RIFLE_GAS) / (RING_FRONT - CAP_REAR)
set_verts(h, a); out['shroud.rifle'] = (h, 'shroud')
rifle_lug = copy(lug, 'frontSight.lug_rifle'); a = verts(rifle_lug); a[:, 0] -= RIFLE_GAS; set_verts(rifle_lug, a)
out['frontSight.lug_rifle'] = (rifle_lug, 'add')

# 10-round magazine: Waffle Mag 2.0 "AR Ten Round Mag Body" + "AR Mag Baseplate" (Spooky; original AR mag model by
# Ivan), meshed by carry_handle/mesh_handle.py and joined by waffle10.py. STEP frame (mm): x width, y up, z front(-)/back(+). Its feed-lip top goes
# where the base magazine's top is, centred on the base top's front/back span. Falls back to the cut CAD mag.
if WAFFLE10:
    before = set(bpy.data.objects)
    bpy.ops.wm.stl_import(filepath=WAFFLE10)
    m = next(o for o in bpy.data.objects if o not in before); m.name = m.data.name = 'magazine.10'
    w = verts(m)
    b = verts(base['magazine']); btop = b[b[:, 2] > b[:, 2].max() - 0.25]
    wtop = w[w[:, 1] > w[:, 1].max() - 25]
    r = np.stack([w[:, 2] * 0.01, w[:, 0] * 0.01, w[:, 1] * 0.01], 1)  # cyclic: no mirror
    r[:, 0] += (btop[:, 0].min() + btop[:, 0].max()) / 2 - (wtop[:, 2].min() + wtop[:, 2].max()) / 2 * 0.01
    r[:, 1] += (b[:, 1].min() + b[:, 1].max()) / 2
    r[:, 2] += b[:, 2].max() - w[:, 1].max() * 0.01
    set_verts(m, r)
    bm = bmesh.new(); bm.from_mesh(m.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(m.data); bm.free()
    dec = m.modifiers.new('d', 'DECIMATE'); dec.ratio = min(1.0, 40000 / len(m.data.polygons))
    bpy.context.view_layer.objects.active = m; bpy.ops.object.modifier_apply(modifier='d')
    out['magazine.10'] = (m, 'magazine')
else:  # the body is straight from z -0.9 to -0.2, so take 0.7 out of it
    m = copy(base['magazine'], 'magazine.10'); a = verts(m)
    lo, hi = -0.9, -0.2
    band = (a[:, 2] >= lo) & (a[:, 2] < hi)
    a[band, 2] = hi - (hi - a[band, 2]) * 0.002
    a[a[:, 2] < lo, 2] += hi - lo
    set_verts(m, a); out['magazine.10'] = (m, 'magazine')

# Pinned stock (featureless): the base collapsible stock with its adjustment lever removed and a permanent
# cross pin through the latch lug, so it cannot slide. The lever is the one loose part spanning
# x 0.59..1.33 below z -0.33 in both bases.
def pinned_stock(src, name):
    c = copy(src, name)
    bm = bmesh.new(); bm.from_mesh(c.data); bm.verts.ensure_lookup_table()
    seen, kill = set(), []
    for v0 in bm.verts:
        if v0.index in seen: continue
        stack, comp = [v0], []; seen.add(v0.index)
        while stack:
            v = stack.pop(); comp.append(v)
            for e in v.link_edges:
                u = e.other_vert(v)
                if u.index not in seen: seen.add(u.index); stack.append(u)
        p = np.array([v.co[:] for v in comp])
        lo, hi = p.min(0), p.max(0)
        if lo[0] > 0.55 and hi[0] < 1.34 and lo[2] > -0.76 and hi[2] < -0.32 and hi[0] - lo[0] > 0.5:
            kill += comp
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    # cross pin with domed heads through the latch lug (x 0.77..0.90, z -0.51..-0.22)
    for y0, depth, rad in ((0.0, 0.25, 0.026), (0.083, 0.012, 0.042), (-0.083, 0.012, 0.042)):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=rad, radius2=rad, depth=depth,
                              matrix=Matrix.Translation((0.835, y0, -0.40)) @ Matrix.Rotation(np.pi / 2, 4, 'X'))
    # welded filler block in the empty lever slot (x 0.60..1.31, z -0.48..-0.34)
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((0.955, 0, -0.41)) @ Matrix.Diagonal((0.70, 0.15, 0.12, 1)))
    bm.to_mesh(c.data); bm.free()
    print('PINNED', name, 'removed', len(kill))
    return c

# Old kit into the CAD frame: rear of the old lower (-0.1) onto the CAD lower rear (+0.09), bore onto the axis, x1.1.
def old_to_cad(o, name, dz=0.0, cut_x=None):
    c = copy(o, name); a = verts(c)
    if cut_x is not None:
        split = split_faces(c, lambda p: p.x < cut_x, name + '_inside'); bpy.data.objects.remove(split); a = verts(c)
    a[:, 0] = (a[:, 0] + 0.1) * 1.1 + 0.09
    a[:, 1] = (a[:, 1] - 0.115) * 1.1
    a[:, 2] = (a[:, 2] - 0.29) * 1.1 + dz
    if cut_x is not None:
        a[:, 0] = np.maximum(a[:, 0], 0.06)  # long faces still reached into the receiver; stop them at its rear
    set_verts(c, a); return c

if FURNITURE:  # smooth parts from build_furniture.py, already in the CAD frame
    furn = load(FURNITURE)
    for o in furn.values():
        o.name = o.data.name = o.name.split('.0')[0] + '_furn'
    pick = {o.name[:-5]: o for o in furn.values()}
    out['stock.fixedA2'] = (pick['stock.fixedA2'], 'stock')
    out['stock.featureless'] = (pinned_stock(base['stock'], 'stock.featureless'), 'stock')
    out['carryHandle.a2'] = (pick['carryHandle.a2'], 'add')
    out['stock.fin'] = (pick['stock.fin'], 'stock')  # spare: fixed stock with a fin; no preset uses it
    # Upper for the carry-handle presets: the CAD upper without its folding rear sight (the A1/A2 upper has none;
    # the handle carries the sight). Only the sight sits above the rail top (0.309) in x -0.80..-0.10.
    up = copy(base['upper'], 'upper.a2')
    cut = split_faces(up, lambda c: -0.80 < c.x < -0.10 and c.z > 0.312, 'upper.a2_sight')
    bpy.data.objects.remove(cut)
    out['upper.a2'] = (up, 'upper')
else:
    out['stock.fixedA2'] = (old_to_cad(old['stock.fixedA2'], 'stock.fixedA2', dz=0.1, cut_x=-0.1), 'stock')
    out['stock.featureless'] = (old_to_cad(old['stock.featureless'], 'stock.featureless', dz=0.1, cut_x=-0.1), 'stock')
    out['carryHandle.a2'] = (old_to_cad(old['carryHandle.a2'], 'carryHandle.a2'), 'add')

# Muzzle devices: fit the old base muzzle box onto the CAD birdcage box, rear faces together.
om = verts(old['muzzle.birdcage'])  # same box as the old base muzzle
cm = verts(base['muzzle'])
for name in ('muzzle.brake', 'muzzle.threadProtector'):
    c = copy(old[name], name); a = verts(c)
    for i in range(3):
        s = (cm[:, i].max() - cm[:, i].min()) / (om[:, i].max() - om[:, i].min())
        a[:, i] = (a[:, i] - om[:, i].max()) * s + cm[:, i].max() if i == 0 else (a[:, i] - (om[:, i].max() + om[:, i].min()) / 2) * s
    set_verts(c, a); out[name] = (c, 'muzzle')

# Muzzle brake: FOSSCAD "5.56/.223 Muzzle Brake" STL (cm, muzzle toward -x, rear at x 0, wrench flats at +-y),
# at true size (5.72 x 2.22 cm), rear face where the old brake's rear was. No STL = keep the old blocky brake.
if BRAKE:
    X1 = verts(out['muzzle.brake'][0])[:, 0].max(); bpy.data.objects.remove(out['muzzle.brake'][0])
    bpy.ops.wm.stl_import(filepath=BRAKE); brk = bpy.context.selected_objects[0]
    brk.data.transform(Matrix.Translation((X1, 0, 0)) @ Matrix.Scale(0.1, 4))
    bm = bmesh.new(); bm.from_mesh(brk.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(brk.data); bm.free()
    brk.name = brk.data.name = 'muzzle.brake'; out['muzzle.brake'] = (brk, 'muzzle')
else:
    brk = out['muzzle.brake'][0]; X1 = verts(brk)[:, 0].max()

# The same brake, permanently attached: one blind pin, closed with a low weld spot in the middle of the wrench
# flat that faces the stage camera (-y, flat at 0.095).
pb = copy(brk, 'muzzle.brakePinned')
bm = bmesh.new(); bm.from_mesh(pb.data)
spot = Matrix.Translation((X1 - 0.062, -0.094, 0)) @ Matrix.Diagonal((0.034, 0.015, 0.034, 1))
bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=1, matrix=spot)
bm.to_mesh(pb.data); bm.free(); out['muzzle.brakePinned'] = (pb, 'muzzle')
for o in (brk, pb):  # smooth round faces, sharp edges kept
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth_by_angle(angle=np.radians(30))

# Magazine lock block over the release button (right side of the lower, +y).
bpy.ops.mesh.primitive_cube_add(size=1)
blk = bpy.context.active_object; blk.name = blk.data.name = 'magLock.block'
blk.data.transform(Matrix.Translation((-1.03, 0.205, -0.365)) @ Matrix.Diagonal((0.16, 0.06, 0.2, 1)))
out['magLock.block'] = (blk, 'add')

out['grip.fin'] = (fin.get('grip.fin') or next(iter(fin.values())), 'grip')  # the old kit also has a grip.fin, so this one imports renamed

# Export the kit and the catalog (bbox in three.js frame: x, z, -y).
catalog = {}
bpy.ops.object.select_all(action='DESELECT')
for name, (o, replaces) in out.items():
    o.name = o.data.name = name; o.select_set(True)
    a = verts(o); t = np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)
    entry = {'replaces': replaces, 'bbox': {'min': t.min(0).round(4).tolist(), 'max': t.max(0).round(4).tolist()}, 'vertexCount': len(a)}
    if name in attach: entry['muzzleAttach'] = attach[name]
    if name.startswith('stock.') and name != 'stock.featureless': entry['hides'] = ['tube']  # the pinned stock keeps the tube
    catalog[name] = entry
    print('NODE', name, len(a), entry['bbox'])
bpy.ops.export_scene.gltf(filepath=out_glb, export_format='GLB', use_selection=True, export_materials='NONE', export_yup=True)
json.dump(catalog, open(out_json, 'w'), indent=2)
print('KITOK', len(out))
