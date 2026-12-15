"""Blend Swap 68521 "Ruger Mini-14" by 7bdidkw. Marked fan art: no commercial use.
Outside parts only, flash hider cut off, scaled to the 37.25 inch rifle.
Blender -b --factory-startup --disable-autoexec --python mini14.py -- IN.blend OUT.glb"""
import bpy, bmesh, sys, math
from mathutils import Matrix
src, out = sys.argv[-2:]
bpy.ops.wm.open_mainfile(filepath=src, load_ui=False, use_scripts=False)
GROUP = {'Cube': 'wood', 'Cube.011': 'magazine'}
CUT = 4.93   # the flash hider starts here
BUDGET = {'wood': 9000, 'magazine': 4000, 'action': 22000}
root = bpy.data.objects['HP_Ruger Mini-14_Empty']
parts = {}
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
for o in root.children:
    if o.type != 'MESH' or 'ExtMag' in o.name or o.name.startswith('LP_'): continue
    for m in o.modifiers:
        if m.type == 'SUBSURF': m.levels = 1
    dg.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    me.transform(o.matrix_world); parts.setdefault(GROUP.get(o.name, 'action'), []).append(me)
keep = []
turn = Matrix(((0, -1, 0, 0), (0, 0, 1, 0), (-1, 0, 0, 0), (0, 0, 0, 1)))  # muzzle to -x, up to +y
scale = 9.46 / (CUT + 4.82)
for g, meshes in parts.items():
    bm = bmesh.new()
    for me in meshes: bm.from_mesh(me)
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, CUT, 0), plane_no=(0, 1, 0), clear_outer=True)
    edges = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    if edges: bmesh.ops.edgeloop_fill(bm, edges=edges)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(g); bm.to_mesh(me); bm.free(); me.materials.clear()
    me.transform(Matrix.Scale(scale, 4) @ turn)
    ob = bpy.data.objects.new('mini_' + g, me); bpy.context.scene.collection.objects.link(ob); keep.append((g, ob))
for o in bpy.data.objects: o.select_set(False)
for g, ob in keep:
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    n = len(ob.data.polygons); k = ob.modifiers.new('d', 'DECIMATE'); k.ratio = min(1, BUDGET[g] / n)
    bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    print('PART', g, n, len(ob.data.polygons), [round(x, 2) for x in ob.dimensions])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_yup=False, use_selection=True, export_materials='NONE', export_texcoords=False, export_animations=False)
