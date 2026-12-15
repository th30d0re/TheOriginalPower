"""Civilian AR-15 for the AR-15 screens: stage-os/public/assets/models/ar15_dd.glb.

Source: AR-15 Complete Reference Design Set (Deterrence Dispensed), STEP/AR-15-Complete_Assembly/AR-15.STEP.
Exterior solids only, meshed by gmsh per stage slot (mesh_dd.py in the session scratchpad; the solid tags are
listed in GROUPS below). No bolt carrier group, hammer, disconnector, selector, springs or buffer. The set's
"Additional_Fire_Control_Groups" folder is not used.

  Blender -b --factory-startup --python build_glb.py -- <stl_dir> <ar15_cad.glb> <out.glb>

Frame: STEP is millimetres, muzzle at x=0 pointing -X, up +Y, the rifle's left side +Z. The stage frame
(ar15_cad.glb) is decimetres, muzzle -X, up +Z, left side -Y, bore on the X axis. The lower receiver's rear
(x=590 mm) goes onto the M4A1 lower's rear (+0.09), so a part fitted to one lower fits the other.

GROUPS (STEP solid tags):
  lower    101 receiver, 88 trigger guard, 73 trigger, 82 bolt catch, 86 mag release, 93/94 takedown pins
  upper    39 receiver, 22 charging handle, 21 latch, 24 dust cover, 32 forward assist
  barrel   52 barrel, 44 front sight, 42 sight post, 43 sling swivel
  muzzle   55 flash hider
  shroud   56/57 handguard halves, 58 delta ring, 60 end cap
  tube     113 buffer tube, 112 nut, 111 end plate
  stock    121 stock, 115 swivel, 116 latch
  grip     123 pistol grip
  magazine 126 body, 129 floor plate
The set has no forward grip, so the M4A1 one is carried over and seated under this handguard.
"""
import sys, math
from pathlib import Path
import bpy
import numpy as np
from mathutils import Matrix

stl_dir, cad_glb, out = sys.argv[sys.argv.index('--') + 1:]
stl_dir = Path(stl_dir)
SLOTS = ['lower', 'upper', 'barrel', 'muzzle', 'shroud', 'stock', 'tube', 'grip', 'magazine']
MAX_FACES = 60000
BORE_Y, BORE_Z, LOWER_REAR = 184.0, 13.5, 590.0

# (x, y, z) mm -> (0.01 (x - 590) + 0.09, -0.01 (z - 13.5), 0.01 (y - 184))
xf = Matrix(((0.01, 0, 0, -0.01 * LOWER_REAR + 0.09),
             (0, 0, -0.01, 0.01 * BORE_Z),
             (0, 0.01, 0, -0.01 * BORE_Y),
             (0, 0, 0, 1)))

bpy.ops.wm.read_factory_settings(use_empty=True)
parts = []
for slot in SLOTS:
    f = stl_dir / f'{slot}.stl'
    if not f.exists():
        print('MISSING', slot); continue
    bpy.ops.wm.stl_import(filepath=str(f))
    obj = bpy.context.selected_objects[0]
    obj.name = obj.data.name = slot
    obj.data.transform(xf)
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True); bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode='OBJECT')
    n = len(obj.data.polygons)
    if n > MAX_FACES:
        m = obj.modifiers.new('dec', 'DECIMATE'); m.ratio = MAX_FACES / n
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    parts.append(obj)
    print('PART', slot, n, '->', len(obj.data.polygons), tuple(round(v, 3) for v in obj.dimensions))

def verts(o):
    a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)

# Forward grip from the M4A1: same x, top seated on the bottom of this handguard.
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=cad_glb)
for o in set(bpy.data.objects) - before:
    if o.type == 'MESH' and o.name.split('.')[0] == 'foregrip':
        o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
        o.name = o.data.name = 'foregrip'
        g = verts(o); hg = verts(bpy.data.objects['shroud'])
        x0, x1 = g[:, 0].min(), g[:, 0].max()
        under = hg[(hg[:, 0] > x0) & (hg[:, 0] < x1) & (np.abs(hg[:, 1]) < 0.05)]
        drop = under[:, 2].min() + 0.01 - g[:, 2].max()
        o.data.transform(Matrix.Translation((0, 0, drop)))
        parts.append(o); print('FOREGRIP drop', round(float(drop), 3))
    else:
        bpy.data.objects.remove(o)

bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_materials='NONE',
                          export_cameras=False, export_lights=False, export_animations=False, export_yup=True)
print('Exported', out, Path(out).stat().st_size)
