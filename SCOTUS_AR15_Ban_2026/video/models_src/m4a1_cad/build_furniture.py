"""Smooth furniture for the armory kit: stock.fixedA2, stock.featureless, carryHandle.a2.

  Blender -b --factory-startup --python build_furniture.py -- <out glb>

Replaces the old low-poly parts that build_kit.py carried over from ar15_parts.glb. Exterior shapes only.
Frame: the CAD rifle frame in Blender (decimetres, muzzle toward -x, z up, bore on the x axis).

Carry handle: side profile traced from the public carrying-handle forging drawing (part 12951015): 6.27 in from
the front face to the rear foot, 1.402 in above the rail datum, 0.77 in wide at the grip, 0.89 in at the base,
window about 3.98 in long, rear face 20 degrees. Placed so its sight floor sits over the rifle's rear sight
(x -0.45) and its base on the rail top (z 0.309). The base runs down over the rail, as on the fixed A2 upper.
Stocks: no drawing in the reference sets. A2 proportions: 10.25 in from the receiver, trapdoor on the buttplate, butt 4.6 in tall and 1.6 in
wide, top line on the receiver top, straight sloped belly. stock.featureless is the same fixed body (the fin grip
does the featureless work). stock.fin adds a fin behind the grip; it is in the kit but no preset uses it.
"""
import bpy, bmesh, sys, math
import numpy as np

_args = sys.argv[sys.argv.index('--') + 1:]
out_glb = _args[0]
HANDLE_STL = _args[1] if len(_args) > 1 else ''  # meshed handle from ../carry_handle/mesh_handle.py
INCH = 0.254
bpy.ops.wm.read_factory_settings(use_empty=True)


def finish(obj, smooth=True):
    obj.data.update()
    for p in obj.data.polygons:
        p.use_smooth = smooth
    return obj


def mesh_from(name, verts, faces):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], faces)
    me.validate()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return finish(o)


def apply_mods(o):
    bpy.context.view_layer.objects.active = o
    for o2 in bpy.context.selected_objects:
        o2.select_set(False)
    o.select_set(True)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    old = o.data
    o.data = me
    bpy.data.meshes.remove(old)
    return o


def join(objs, name):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = o.data.name = name
    return o


# ---------- 2D helpers ----------

def fillet(points):
    """points: (x, y, r) corners of a closed polygon; r > 0 rounds that corner. Returns (x, y) list."""
    out = []
    n = len(points)
    for i, (x, y, r) in enumerate(points):
        if r <= 0:
            out.append((x, y)); continue
        p = np.array([x, y]); a = np.array(points[i - 1][:2]); b = np.array(points[(i + 1) % n][:2])
        u = (a - p) / np.linalg.norm(a - p); v = (b - p) / np.linalg.norm(b - p)
        ang = math.acos(max(-1.0, min(1.0, float(u @ v))))
        t = r / math.tan(ang / 2)
        t = min(t, 0.45 * np.linalg.norm(a - p), 0.45 * np.linalg.norm(b - p))
        r = t * math.tan(ang / 2)
        p1 = p + u * t; p2 = p + v * t
        bis = (u + v) / np.linalg.norm(u + v)
        c = p + bis * (r / math.sin(ang / 2))
        a1 = math.atan2(*(p1 - c)[::-1]); a2 = math.atan2(*(p2 - c)[::-1])
        d = (a2 - a1 + math.pi) % (2 * math.pi) - math.pi
        for k in range(17):
            th = a1 + d * k / 16
            out.append((c[0] + r * math.cos(th), c[1] + r * math.sin(th)))
    return out


def extrude(name, outline, y0, y1, holes=(), bevel=0.006, segments=3):
    """Extrude a closed outline in the x-z plane from y0 to y1, with holes, then bevel the edges."""
    bm = bmesh.new()
    loops = [outline] + list(holes)
    edges = []
    for loop in loops:
        vs = [bm.verts.new((x, y0, z)) for x, z in loop]
        for i in range(len(vs)):
            edges.append(bm.edges.new((vs[i], vs[(i + 1) % len(vs)])))
    bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=edges)
    faces = list(bm.faces)
    ex = bmesh.ops.extrude_face_region(bm, geom=faces)
    moved = [g for g in ex['geom'] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=moved, vec=(0, y1 - y0, 0))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if bevel:
        m = o.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = segments
        m.limit_method = 'ANGLE'; m.angle_limit = math.radians(30); m.harden_normals = False
        apply_mods(o)
    return finish(o)


# ---------- carry handle ----------
# Drawing pixels (forging side view, 114 px per inch) to rifle frame.
PX_IN = 114.0
SIGHT_PX, SIGHT_X = 1000.0, -0.45   # sight floor centre over the rifle's rear sight
DATUM_PY, DATUM_Z = 1205.0, 0.32    # datum B just above the rail top (0.309)


def P(px, py, r=0.0):
    return (SIGHT_X - (px - SIGHT_PX) / PX_IN * INCH, DATUM_Z + (DATUM_PY - py) / PX_IN * INCH, r / PX_IN * INCH)


def handle_from_stl(path):
    """The printable carry handle (solid 9 of its STEP), mm, rear sight toward -x, windage knob toward -y.
    Into the rifle frame: rear toward +x, right side +y, sight drum (x -164.9 mm) over the rear sight at x -0.45,
    rail contact face (z -0.8 mm) on the rail top (z 0.309), centreline y -0.155 mm on the bore."""
    bpy.ops.wm.stl_import(filepath=path)
    o = bpy.context.selected_objects[0]
    v = np.array([p.co[:] for p in o.data.vertices])
    v = np.stack([-v[:, 0] * 0.01 - 2.099, -(v[:, 1] + 0.155) * 0.01, 0.309 + (v[:, 2] + 0.8) * 0.01], 1)
    o.data.vertices.foreach_set('co', v.ravel())
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.reverse_faces(bm, faces=bm.faces)  # the y mirror flipped the winding
    bm.to_mesh(o.data); bm.free()
    m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = min(1.0, 40000 / max(1, len(o.data.polygons)))
    apply_mods(o)
    o.name = o.data.name = 'carryHandle.a2'
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def handle():
    hw, base_w, ear_in = 0.385 * INCH, 0.445 * INCH, 0.28 * INCH
    body = fillet([P(887, 1250), P(1693, 1250), P(1693, 1088, 57), P(1075, 1040, 12), P(1075, 1110, 8), P(938, 1110)])
    window = fillet([P(1185, 1112, 12), P(1185, 1195, 12), P(1645, 1195, 35), P(1645, 1118, 35)])
    parts = [extrude('h_body', body, -hw, hw, holes=[window], bevel=0.007)]
    ear = fillet([P(887, 1250), P(1075, 1250), P(1075, 1040, 10), P(965, 1036, 14)])
    parts.append(extrude('h_ear_l', ear, ear_in, hw, bevel=0.004))
    parts.append(extrude('h_ear_r', ear, -hw, -ear_in, bevel=0.004))
    base = fillet([P(887, 1250), P(1693, 1250), P(1693, 1205), P(887, 1205)])
    parts.append(extrude('h_base', base, -base_w, base_w, bevel=0.008))
    return join(parts, 'carryHandle.a2')


# ---------- stocks (loft of superellipse sections) ----------
X0, X1 = 0.06, 0.09 + 10.25 * INCH     # front face just inside the receiver rear (0.09); butt 10.25 in back
TOP0, BOT0 = 0.17, -0.40               # receiver rear face
TOP1, BOT1 = 0.20, -0.97               # butt: 4.6 in tall
W0, W1 = 0.16, 0.205                   # half widths


def stock_station(t):
    top = TOP0 + (TOP1 - TOP0) * t
    bot = BOT0 + (BOT1 - BOT0) * t ** 1.12
    w = W0 + (W1 - W0) * t
    return top, bot, w


def loft(name, stations, n=56, ex=3.2):
    """stations: (x, zc, half_h, half_w, scale). Superellipse rings, capped ends."""
    th = np.linspace(0, 2 * math.pi, n, endpoint=False)
    c, s = np.cos(th), np.sin(th)
    ring_y = np.sign(c) * np.abs(c) ** (2 / ex)
    ring_z = np.sign(s) * np.abs(s) ** (2 / ex)
    verts, faces = [], []
    for x, zc, hh, hw, k in stations:
        for j in range(n):
            verts.append((x, ring_y[j] * hw * k, zc + ring_z[j] * hh * k))
    m = len(stations)
    for i in range(m - 1):
        for j in range(n):
            a = i * n + j; b = i * n + (j + 1) % n
            faces.append((a, b, b + n, a + n))
    for i, flip in ((0, True), (m - 1, False)):
        cx = sum(verts[i * n + j][0] for j in range(n)) / n
        cz = sum(verts[i * n + j][2] for j in range(n)) / n
        verts.append((cx, 0.0, cz)); ci = len(verts) - 1
        for j in range(n):
            a = i * n + j; b = i * n + (j + 1) % n
            faces.append((ci, b, a) if flip else (ci, a, b))
    o = mesh_from(name, verts, faces)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces)); bm.to_mesh(o.data); bm.free()
    return finish(o)


def a2_body(name):
    st = []
    for t in np.linspace(0, 1, 60):
        x = X0 + (X1 - 0.035 - X0) * t
        top, bot, w = stock_station(min(1.0, t))
        k = 0.985 if abs(x - (X1 - 0.16)) < 0.012 else 1.0   # buttplate seam
        st.append((x, (top + bot) / 2, (top - bot) / 2, w, k))
    top, bot, w = stock_station(1.0)
    for dx, k in ((0.02, 0.985), (0.03, 0.95), (0.035, 0.88)):  # rounded butt edge
        st.append((X1 - 0.035 + dx, (top + bot) / 2, (top - bot) / 2, w, k))
    body = loft(name + '_body', st)
    # sling swivel on a stud under the toe
    sx = X1 - 0.30
    belly = stock_station((sx - X0) / (X1 - X0))[1]
    bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=0.05, vertices=20, location=(sx, 0, belly - 0.005))
    stud = finish(bpy.context.active_object)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.045, minor_radius=0.009, major_segments=24, minor_segments=8,
                                     location=(sx, 0, belly - 0.068), rotation=(math.pi / 2, 0, 0))
    swivel = finish(bpy.context.active_object)
    return [body, stud, swivel, trapdoor(name)]


def trapdoor(name):
    """Raised trapdoor panel on the buttplate (rear face at X1), upper-middle of the butt."""
    top, bot, w = stock_station(1.0)
    zc = top - 0.42 * (top - bot)
    hh, hw = 0.30 * (top - bot), 0.55 * w
    outline = fillet([(-hw, zc - hh, 0.05), (hw, zc - hh, 0.05), (hw, zc + hh, 0.05), (-hw, zc + hh, 0.05)])
    o = extrude(name + '_door', outline, X1 - 0.006, X1 + 0.005, bevel=0.003)  # built in (y, x, z) order
    v = np.array([p.co[:] for p in o.data.vertices])
    o.data.vertices.foreach_set('co', np.stack([v[:, 1], v[:, 0], v[:, 2]], 1).ravel())
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    # hinge pin along the lower edge of the door
    bpy.ops.mesh.primitive_cylinder_add(radius=0.012, depth=2 * hw * 0.8, vertices=16,
                                        location=(X1 + 0.004, 0, zc - hh - 0.01), rotation=(math.pi / 2, 0, 0))
    return join([finish(o), finish(bpy.context.active_object)], name + '_trap')


def fin_stock():
    parts = a2_body('stock.fin')
    # Fin behind the grip. Grip back edge (both rifles): z -0.8 -> x 0.00, -1.0 -> 0.15, -1.2 -> 0.29.
    def belly(x):
        t = (x - X0) / (X1 - X0); return stock_station(t)[1]
    fin = fillet([(0.10, -0.10, 0), (0.10, -0.74, 0.06), (0.26, -1.0, 0.08), (0.39, -1.17, 0.06),
                  (0.60, -1.19, 0.10), (0.82, -0.98, 0.20), (1.10, -0.80, 0.25), (1.45, belly(1.45) + 0.08, 0),
                  (1.45, -0.10, 0)])
    parts.append(extrude('fin', fin, -0.12, 0.12, bevel=0.035, segments=6))
    return join(parts, 'stock.fin')


objs = [handle_from_stl(HANDLE_STL) if HANDLE_STL else handle(), join(a2_body('stock.fixedA2'), 'stock.fixedA2'), join(a2_body('stock.featureless'), 'stock.featureless'), fin_stock()]
for o in bpy.context.selected_objects:
    o.select_set(False)
for o in objs:
    o.select_set(True)
    print('FURN', o.name, len(o.data.polygons), [round(v, 3) for v in o.dimensions])
bpy.ops.export_scene.gltf(filepath=out_glb, export_format='GLB', use_selection=True, export_materials='NONE')
print('FURNOK')
