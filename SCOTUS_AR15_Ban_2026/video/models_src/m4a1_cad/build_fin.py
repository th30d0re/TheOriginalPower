"""Fin grip (Thingiverse 3015586, left-handed remix) aligned to the CAD rifle's pistol grip seat.
Run: Blender -b --factory-startup --python build_fin.py -- <fin.stl> <cad.glb> <out.glb>"""
import bpy, sys, math, mathutils
SEAT_REAR = -0.14  # rear end of the CAD grip's flat top (measured)
fin_stl, cad_glb, out = sys.argv[-3:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=cad_glb)
grip = bpy.data.objects['grip']
gb = [grip.matrix_world @ mathutils.Vector(c) for c in grip.bound_box]
gmin = [min(v[i] for v in gb) for i in range(3)]; gmax = [max(v[i] for v in gb) for i in range(3)]
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.wm.stl_import(filepath=fin_stl)
o = bpy.context.selected_objects[0]; o.name = o.data.name = 'grip.fin'
o.scale = (0.01, 0.01, 0.01); bpy.context.view_layer.update()
bpy.ops.object.transform_apply(scale=True)
# The STL stands the grip upright for printing, so its tang top slopes 25 deg down toward the rear.
# Tang top face in the scaled STL frame (measured): front (-0.15, 0.535), rear (0.085, 0.425) in x-z.
A, B = mathutils.Vector((-0.15, 0, 0.535)), mathutils.Vector((0.085, 0, 0.425))
tilt = math.atan2(A.z - B.z, B.x - A.x)  # about 25 deg
R = mathutils.Matrix.Rotation(-tilt, 4, 'Y')  # rear up, bottom rakes back like the A2 grip
o.data.transform(R); A, B = R @ A, R @ B
fb = [mathutils.Vector(c) for c in o.bound_box]
fmin = [min(v[i] for v in fb) for i in range(3)]; fmax = [max(v[i] for v in fb) for i in range(3)]
# the tang top's middle onto the middle of the pistol grip's flat seat, side to side centered
seat = mathutils.Vector(((gmin[0] + SEAT_REAR) / 2, (gmin[1] + gmax[1]) / 2, gmax[2]))
mid = (A + B) / 2
o.location = (seat.x - mid.x, seat.y - (fmin[1] + fmax[1]) / 2, seat.z - mid.z)
bpy.context.view_layer.update(); bpy.ops.object.transform_apply(location=True)
m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1.0, 20000 / len(o.data.polygons))
bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.shade_auto_smooth(angle=0.61)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True)
print('FINOK', len(o.data.polygons), [round(x, 2) for x in gmin], [round(x, 2) for x in gmax])
