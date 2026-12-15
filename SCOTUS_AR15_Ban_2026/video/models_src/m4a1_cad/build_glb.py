"""Assemble the CAD rifle (exterior parts only) into stage-os/public/assets/models/ar15_cad.glb.

Input: one STL per stage slot, meshed by gmsh from ~/GFiles/AR/M4A1/M4A1.step
(exterior solids only: no bolt carrier group, fire-control group, selector, springs or pins).

  Blender -b --factory-startup --python build_glb.py -- <stl_dir>

Frame: STEP is millimetres, muzzle +X, up +Z.  The stage rifles use decimetres with the
muzzle along -X, so scale 0.01, turn 180 degrees about Z, and shift so the rifle spans
about -5.9..+1.9 like the other models.
"""
import sys, math
from pathlib import Path
import bpy
from mathutils import Matrix

stl_dir = Path(sys.argv[sys.argv.index("--") + 1])
ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "stage-os/public/assets/models/ar15_cad.glb"
SLOTS = ["lower", "upper", "barrel", "muzzle", "shroud", "stock", "tube", "grip", "magazine", "foregrip"]
MAX_FACES = 60000

bpy.ops.wm.read_factory_settings(use_empty=True)
xf = Matrix.Translation((-2.0, 0.0, 0.0)) @ Matrix.Rotation(math.pi, 4, "Z") @ Matrix.Scale(0.01, 4)
parts = []
for slot in SLOTS:
    f = stl_dir / f"{slot}.stl"
    if not f.exists():
        print("MISSING", slot); continue
    bpy.ops.wm.stl_import(filepath=str(f))
    obj = bpy.context.selected_objects[0]
    obj.name = obj.data.name = slot
    obj.data.transform(xf)
    bpy.ops.object.select_all(action="DESELECT"); obj.select_set(True); bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.object.mode_set(mode="OBJECT")
    n = len(obj.data.polygons)
    if n > MAX_FACES:
        m = obj.modifiers.new("dec", "DECIMATE"); m.ratio = MAX_FACES / n
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    parts.append(obj)
    print("PART", slot, n, "->", len(obj.data.polygons), tuple(round(v, 3) for v in obj.dimensions))

bpy.ops.object.select_all(action="DESELECT")
for p in parts: p.select_set(True)
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_materials="NONE",
                          export_cameras=False, export_lights=False, export_animations=False, export_yup=True)
print("Exported", OUT, OUT.stat().st_size)
