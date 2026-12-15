"""Export the 2017 AR-15 exterior as the named meshes used by Rifle3D.

Run from the repository root:
  /Applications/Blender.app/Contents/MacOS/Blender \
    -b video/models_src/ar15_82/AR_15.blend \
    --python video/models_src/ar15_82/export_parts.py

The source barrel and muzzle device are one continuous mesh.  The export splits
them at the visible shoulder near source Y=3.75.  No internal geometry is added.
"""

from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix


ROOT = Path(bpy.path.abspath("//")).parents[2]
OUTPUT = ROOT / "stage-os/public/assets/models/ar15_swap.glb"

# Object membership was established from world-space bounds and labeled side
# renders.  Sights and receiver controls travel with their attached assembly.
PART_SOURCES = {
    "lower": [
        "Cube.002", "Cube.003", "Circle", "Circle.001",
        "Cylinder.008", "Cylinder.009", "Cylinder.010", "Cube.001",
    ],
    "upper": [
        "Cube.006", "Cube.007", "Cube.008", "Cube.009", "Cube.011", "Cylinder.004", "Cube.016",
        "Cylinder.005", "Cube.017", "Cylinder.006", "Cylinder.007", "Cube.018",
    ],
    "barrel": ["Cylinder.002"],
    "muzzle": ["Cylinder.002"],
    "shroud": [
        "Cylinder.003", "Cube.010", "Cube.012", "Cube.013", "Cube.014",
        "Cube.015", "Circle.002", "Cylinder.011",
    ],
    "stock": ["Cylinder", "Cube.004", "Cube.005", "Cylinder.001"],
    "grip": ["Cube"],
    "magazine": ["Cube.001"],
}

MUZZLE_START_Y = 3.75
MODEL_SCALE = 0.79


def baked_mesh(source: bpy.types.Object) -> bpy.types.Mesh:
    """Bake mirror/array geometry at the source cage's compact resolution."""
    subdivision = [modifier for modifier in source.modifiers if modifier.type == "SUBSURF"]
    saved_levels = [(modifier.levels, modifier.render_levels) for modifier in subdivision]
    for modifier in subdivision:
        modifier.levels = 0
        modifier.render_levels = 0
    bpy.context.view_layer.update()
    evaluated = source.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = bpy.data.meshes.new_from_object(evaluated)
    mesh.transform(source.matrix_world)
    for modifier, (levels, render_levels) in zip(subdivision, saved_levels):
        modifier.levels = levels
        modifier.render_levels = render_levels
    return mesh



# The source models the magwell and the magazine as one mesh (Cube.001).  The
# magwell is part of the lower receiver, so cut that mesh where the full-width
# well (x = +/-0.20) narrows to the magazine body (x = +/-0.17), measured in
# the source frame before ORIENT.  The lower keeps the well; the magazine keeps
# the body below it.  Both cut faces are capped.
MAGWELL_SEAM_Z = -0.175


def split_magwell(mesh: bpy.types.Mesh, part: str) -> None:
    bm = bmesh.new()
    bm.from_mesh(mesh)
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    cut = bmesh.ops.bisect_plane(
        bm, geom=geom, dist=1e-5, plane_co=(0.0, 0.0, MAGWELL_SEAM_Z), plane_no=(0.0, 0.0, 1.0),
        clear_inner=(part == "lower"), clear_outer=(part == "magazine"),
    )
    edges = [e for e in cut["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    if edges:
        bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    bm.to_mesh(mesh)
    bm.free()

def retain_barrel_region(mesh: bpy.types.Mesh, part: str) -> None:
    """Keep the barrel or muzzle side of the source mesh's visible shoulder."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    remove = []
    for face in bm.faces:
        center_y = sum(vertex.co.y for vertex in face.verts) / len(face.verts)
        if (part == "barrel" and center_y >= MUZZLE_START_Y) or (part == "muzzle" and center_y < MUZZLE_START_Y):
            remove.append(face)
    bmesh.ops.delete(bm, geom=remove, context="FACES")
    loose = [vertex for vertex in bm.verts if not vertex.link_faces]
    if loose:
        bmesh.ops.delete(bm, geom=loose, context="VERTS")
    bm.to_mesh(mesh)
    bm.free()


def build_part(part: str, source_names: list[str]) -> bpy.types.Object:
    pieces = []
    for source_name in source_names:
        source = bpy.data.objects[source_name]
        mesh = baked_mesh(source)
        if source_name == "Cylinder.002":
            retain_barrel_region(mesh, part)
        if source_name == "Cube.001":
            split_magwell(mesh, part)
        piece = bpy.data.objects.new(f"{part}.{source_name}", mesh)
        bpy.context.collection.objects.link(piece)
        pieces.append(piece)

    bpy.ops.object.select_all(action="DESELECT")
    for piece in pieces:
        piece.select_set(True)
    bpy.context.view_layer.objects.active = pieces[0]
    bpy.ops.object.join()
    result = bpy.context.view_layer.objects.active
    result.name = part
    result.data.name = part
    result.data.materials.clear()
    return result


# Remove every source object, light, camera, and the large ground Plane after the
# displayed meshes have been baked into the eight named exterior parts.
parts = [build_part(part, sources) for part, sources in PART_SOURCES.items()]
for obj in list(bpy.context.scene.objects):
    if obj not in parts:
        bpy.data.objects.remove(obj, do_unlink=True)

# The source points its muzzle along +Y.  The M4 points its muzzle along -X.
# The uniform scale and translation match the M4's -5.9..+1.9 length envelope,
# receiver position, center thickness, and vertical barrel line.
orient = Matrix.Translation((-1.90, 0.115, -0.11)) @ Matrix.Rotation(1.5707963267948966, 4, "Z") @ Matrix.Scale(MODEL_SCALE, 4)
for part in parts:
    part.data.transform(orient)
    part.data.update()

bpy.ops.object.select_all(action="DESELECT")
for part in parts:
    part.select_set(True)
bpy.context.view_layer.objects.active = parts[0]

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_format="GLB",
    use_selection=True,
    export_materials="NONE",
    export_cameras=False,
    export_lights=False,
    export_animations=False,
    export_extras=False,
    export_yup=True,
)
print(f"Exported {OUTPUT}")
for part in parts:
    print(part.name, tuple(round(value, 4) for value in part.dimensions), len(part.data.vertices))
