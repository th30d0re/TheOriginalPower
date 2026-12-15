"""Split the meshed stock group into the sliding stock and the parts that stay on the lower
(receiver extension = buffer tube 172, receiver extension nut = castle nut 176, end plate 171).
Each loose island is assigned to the STEP solid whose bounding box contains it best.
Run: Blender -b --factory-startup --python split_stock.py -- <stock_full.stl> <volumes.json> <out_dir>"""
import bpy, bmesh, sys, json, mathutils
src, vol_json, out = sys.argv[-3:]
TUBE = {172, 176, 171}; STOCK = {146, 147, 150}
vols = {r['tag']: r['bb'] for r in json.load(open(vol_json)) if r['tag'] in TUBE | STOCK}
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.stl_import(filepath=src)
o = bpy.context.selected_objects[0]
bpy.context.view_layer.objects.active = o
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
def score(bb, lo, hi):
    # fraction of the island's box inside the solid's box, minus a size mismatch term
    inside = 1.0
    for i in range(3):
        a, b = max(lo[i], bb[i]), min(hi[i], bb[i + 3])
        inside *= max(0.0, b - a) / max(1e-6, hi[i] - lo[i])
    vi = 1.0; vb = 1.0
    for i in range(3): vi *= max(1e-3, hi[i] - lo[i]); vb *= max(1e-3, bb[i + 3] - bb[i])
    return inside - 0.1 * abs(vi / vb - 1) if vi <= vb * 1.05 else inside - 0.5
groups = {'tube': [], 'stock': []}; tally = {}
for p in list(bpy.context.scene.objects):
    if p.type != 'MESH': continue
    vs = [p.matrix_world @ v.co for v in p.data.vertices]
    lo = [min(v[i] for v in vs) for i in range(3)]; hi = [max(v[i] for v in vs) for i in range(3)]
    tag = max(vols, key=lambda t: score(vols[t], lo, hi))
    tally[tag] = tally.get(tag, 0) + 1
    groups['tube' if tag in TUBE else 'stock'].append(p)
print('ISLANDS', tally)
for name, objs in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for p in objs: p.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.wm.stl_export(filepath=f"{out}/{name}.stl", export_selected_objects=True)
    print('WROTE', name, len(objs))
