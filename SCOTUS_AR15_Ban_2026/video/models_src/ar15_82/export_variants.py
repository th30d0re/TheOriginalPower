"""Export outside-only AR-15 part variants for Rifle3D slot swaps.

Run from the repository root (read-only on the .blend — never save it):
  /Applications/Blender.app/Contents/MacOS/Blender \\
    -b video/models_src/ar15_82/AR_15.blend \\
    --python video/models_src/ar15_82/export_variants.py

Variants share the exact orient / MODEL_SCALE frame of export_parts.py so each
node drops onto ar15_swap.glb. No internal fire-control geometry is created.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector


ROOT = Path(bpy.path.abspath("//")).parents[2]
OUTPUT_GLB = ROOT / "stage-os/public/assets/models/ar15_parts.glb"
OUTPUT_JSON = ROOT / "stage-os/src/armoryParts.json"
RENDER_DIR = Path(bpy.path.abspath("//")) / "renders" / "variants"

MUZZLE_START_Y = 3.75
MODEL_SCALE = 0.79
ORIENT = (
    Matrix.Translation((-1.90, 0.115, -0.11))
    @ Matrix.Rotation(math.pi / 2, 4, "Z")
    @ Matrix.Scale(MODEL_SCALE, 4)
)

# Base exterior membership — identical to export_parts.py.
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

# Measured from the oriented base export (Blender frame before glTF Y-up).
BREECH_X = -1.7958168983459473
BARREL_MUZZLE_X = -5.199029445648193
BARREL_AXIS_Y = 0.11500011757016182
BARREL_AXIS_Z = 0.292908750474453
MUZZLE_END_X = -5.788725852966309

UNITS_PER_INCH = abs(BARREL_MUZZLE_X - BREECH_X) / 16.0
AXIS_Y = 0.115

# Seating references from oriented base bounds.
LOWER_REAR_X = -0.09877192974090576
LOWER_MAX_Y = 0.2835911512374878
LOWER_MIN_Z = -0.40780383348464966
STOCK_TUBE_MIN_X = -1.0001511573791504
GRIP_MIN_Z = -1.1574639081954956
GRIP_MAX_Z = 0.01701466739177704
RAIL_DECK_Z = 0.72
MAG_WELL_FRONT_X = -1.0372679233551025


def baked_mesh(source: bpy.types.Object) -> bpy.types.Mesh:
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


def build_base_part(part: str, source_names: list[str]) -> bpy.types.Object:
    pieces = []
    for source_name in source_names:
        source = bpy.data.objects[source_name]
        mesh = baked_mesh(source)
        if source_name == "Cylinder.002":
            retain_barrel_region(mesh, part)
        if source_name == "Cube.001":
            split_magwell(mesh, part)
        piece = bpy.data.objects.new(f"_base.{part}.{source_name}", mesh)
        bpy.context.collection.objects.link(piece)
        pieces.append(piece)

    if len(pieces) == 1:
        result = pieces[0]
    else:
        bpy.ops.object.select_all(action="DESELECT")
        for piece in pieces:
            piece.select_set(True)
        bpy.context.view_layer.objects.active = pieces[0]
        bpy.ops.object.join()
        result = bpy.context.view_layer.objects.active
    result.name = f"_base.{part}"
    result.data.name = f"_base.{part}"
    result.data.materials.clear()
    result.data.transform(ORIENT)
    result.data.update()
    return result


def mesh_object(name: str, bm: bmesh.types.BMesh) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.clear()
    return obj


def box(bm: bmesh.types.BMesh, cx: float, cy: float, cz: float, sx: float, sy: float, sz: float) -> list:
    return bmesh.ops.create_cube(
        bm,
        size=1.0,
        matrix=Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0)),
    )["verts"]


def cyl(
    bm: bmesh.types.BMesh,
    cx: float,
    cy: float,
    cz: float,
    radius: float,
    depth: float,
    axis: str = "X",
    segments: int = 12,
) -> list:
    # bmesh cylinder is along +Z; rotate into place.
    if axis == "X":
        rot = Matrix.Rotation(math.pi / 2, 4, "Y")
    elif axis == "Y":
        rot = Matrix.Rotation(-math.pi / 2, 4, "X")
    else:
        rot = Matrix.Identity(4)
    mat = Matrix.Translation((cx, cy, cz)) @ rot
    return bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius,
        radius2=radius,
        depth=depth,
        matrix=mat,
    )["verts"]


def bbox_blender(obj: bpy.types.Object) -> tuple[list[float], list[float]]:
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    return [min(xs), min(ys), min(zs)], [max(xs), max(ys), max(zs)]


def to_yup(v: list[float] | Vector) -> list[float]:
    """Blender (X,Y,Z) → glTF / Three.js Y-up (X, Z, -Y), matching export_yup."""
    return [float(v[0]), float(v[2]), float(-v[1])]


def yup_bbox(bmin: list[float], bmax: list[float]) -> dict:
    corners = [
        to_yup([x, y, z])
        for x in (bmin[0], bmax[0])
        for y in (bmin[1], bmax[1])
        for z in (bmin[2], bmax[2])
    ]
    return {
        "min": [min(c[0] for c in corners), min(c[1] for c in corners), min(c[2] for c in corners)],
        "max": [max(c[0] for c in corners), max(c[1] for c in corners), max(c[2] for c in corners)],
    }


def duplicate_mesh(src: bpy.types.Object, name: str) -> bpy.types.Object:
    mesh = src.data.copy()
    mesh.name = name
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def scale_barrel_length(src: bpy.types.Object, name: str, inches: float) -> tuple[bpy.types.Object, list[float]]:
    """Keep breech X fixed; scale length only; return muzzle attach in Blender frame."""
    obj = duplicate_mesh(src, name)
    target_len = inches * UNITS_PER_INCH
    base_len = abs(BARREL_MUZZLE_X - BREECH_X)
    scale = target_len / base_len
    for vert in obj.data.vertices:
        # Breech at BREECH_X (max X); muzzle-ward is more negative X.
        vert.co.x = BREECH_X + (vert.co.x - BREECH_X) * scale
    obj.data.update()
    muzzle_attach = [BREECH_X - target_len, BARREL_AXIS_Y, BARREL_AXIS_Z]
    return obj, muzzle_attach


def extrude_xz_profile(
    name: str,
    profile_xz: list[tuple[float, float]],
    y_center: float,
    thickness: float,
    bevel: float = 0.0,
) -> bpy.types.Object:
    """Extrude a closed XZ side-profile along Y, optional edge bevel."""
    bm = bmesh.new()
    verts = [bm.verts.new((x, y_center, z)) for x, z in profile_xz]
    bm.verts.ensure_lookup_table()
    face = bm.faces.new(verts)
    geom = bmesh.ops.extrude_face_region(bm, geom=[face])
    extruded = [e for e in geom["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=extruded, vec=(0.0, thickness, 0.0))
    # Center the slab on y_center.
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0.0, -thickness / 2.0, 0.0))
    if bevel > 0.0:
        try:
            bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
            edges = list(bm.edges)
            if edges:
                bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect="EDGES")
        except Exception as exc:  # noqa: BLE001 — bevel is cosmetic
            print(f"bevel skipped on {name}: {exc}")
    return mesh_object(name, bm)


def make_receiver_extension_tube(bm: bmesh.types.BMesh) -> None:
    """Buffer-tube visual that seats inside the lower and runs into the stock body."""
    # Tube from deep in the lower through the end plate and a short way into the stock.
    tube_end = LOWER_REAR_X + 0.55
    length = tube_end - STOCK_TUBE_MIN_X
    cx = (tube_end + STOCK_TUBE_MIN_X) / 2.0
    cyl(bm, cx, AXIS_Y, 0.08, 0.118, length, axis="X", segments=14)
    # End-plate ring on the lower rear face.
    cyl(bm, LOWER_REAR_X, AXIS_Y, 0.08, 0.150, 0.08, axis="X", segments=14)


def a2_stock_profile(featureless: bool) -> list[tuple[float, float]]:
    """Closed XZ polyline for an A2 rifle stock (~10 in receiver-to-butt).

    Front face overlaps the lower rear slightly so beveling cannot open a gap.
    Vertical span at the receiver matches the extension / end-plate height.
    """
    # Slightly into the lower so the seated face stays flush after bevel.
    front = LOWER_REAR_X - 0.03
    length = 10.0 * UNITS_PER_INCH
    butt = front + length
    # Front face capped at the lower's rear height so the stock cannot read as an
    # upper/lower gap in side view. Comb rises only after clearing the upper.
    lower_top = 0.13
    profile = [
        (front, lower_top),                      # flush with lower rear top
        (front + 1.2 * UNITS_PER_INCH, 0.22),    # comb begins behind receiver
        (front + 3.5 * UNITS_PER_INCH, 0.30),
        (front + 7.0 * UNITS_PER_INCH, 0.32),    # cheek
        (butt - 0.2 * UNITS_PER_INCH, 0.34),     # heel top
        (butt, 0.32),                            # buttplate top
        (butt + 0.05 * UNITS_PER_INCH, 0.10),    # buttplate face
        (butt + 0.02 * UNITS_PER_INCH, -0.02),   # trap-door recess
        (butt, -0.24),                           # buttplate toe
        (butt - 1.0 * UNITS_PER_INCH, -0.30),    # toe curve
        (front + 5.0 * UNITS_PER_INCH, -0.18),   # belly
        (front + 1.5 * UNITS_PER_INCH, -0.08),
        (front, -0.08),                          # underside at receiver
    ]
    if featureless:
        # Lower web reaches the B5 fin-grip rear V (tip ≈ x 0.14, z -0.52).
        web = [
            (front + 3.0 * UNITS_PER_INCH, -0.18),
            (front + 1.5 * UNITS_PER_INCH, -0.40),
            (0.12, -0.50),
            (0.04, -0.90),
            (front + 0.2 * UNITS_PER_INCH, -0.45),
            (front, -0.12),
        ]
        profile = profile[:-3] + web
    return profile


def _finish_stock(name: str, body: bpy.types.Object) -> bpy.types.Object:
    """Join receiver-extension tube + a solid collar that seals the lower rear face."""
    bm = bmesh.new()
    make_receiver_extension_tube(bm)
    # Collar block flush on the lower rear — stays within the lower's height.
    box(bm, LOWER_REAR_X + 0.04, AXIS_Y, 0.03, 0.12, 1.25 * UNITS_PER_INCH, 0.22)
    extras = mesh_object(f"_stock_extras_{name}", bm)
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    extras.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()
    result = bpy.context.view_layer.objects.active
    result.name = name
    result.data.name = name
    return result


def make_stock_fixed_a2() -> bpy.types.Object:
    """Fixed A2 stock from side silhouette; front face flush on lower rear."""
    width = 1.45 * UNITS_PER_INCH
    body = extrude_xz_profile(
        "stock.fixedA2",
        a2_stock_profile(featureless=False),
        AXIS_Y,
        width,
        bevel=0.010,
    )
    return _finish_stock("stock.fixedA2", body)


def make_stock_featureless() -> bpy.types.Object:
    """Fixed featureless stock: A2 body + lower web sized to meet a fin grip."""
    width = 1.45 * UNITS_PER_INCH
    body = extrude_xz_profile(
        "stock.featureless",
        a2_stock_profile(featureless=True),
        AXIS_Y,
        width,
        bevel=0.010,
    )
    return _finish_stock("stock.featureless", body)


def boolean_difference(host: bpy.types.Object, cutter: bpy.types.Object) -> None:
    mod = host.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    if hasattr(mod, "solver"):
        mod.solver = "FLOAT"
    mod.object = cutter
    bpy.context.view_layer.objects.active = host
    try:
        bpy.ops.object.modifier_apply(modifier=mod.name)
    except Exception as exc:  # noqa: BLE001
        print(f"boolean skipped on {host.name}: {exc}")
        host.modifiers.remove(mod)
    if cutter.name in bpy.data.objects:
        bpy.data.objects.remove(cutter, do_unlink=True)


def base_grip_metrics(base_grip: bpy.types.Object) -> dict:
    """Front-strap samples and mid-height depth from the oriented base grip mesh.

    The base grip mesh includes a forward mount shelf under the trigger/magwell
    (x ≲ −0.70). Metrics ignore that shelf and use the finger-strap body only.
    """
    # Body-only verts: drop the forward shelf that reaches under the trigger guard.
    SHELF_CUT = -0.70
    bands: dict[float, list] = {}
    for vert in base_grip.data.vertices:
        if vert.co.x < SHELF_CUT:
            continue
        key = round(vert.co.z, 2)
        bands.setdefault(key, []).append(vert.co)

    rows = []
    for z, pts in sorted(bands.items()):
        front_x = min(p.x for p in pts)
        rear_x = max(p.x for p in pts)
        rows.append((z, front_x, rear_x, rear_x - front_x))

    top_z = max(v.co.z for v in base_grip.data.vertices)
    bot_z = min(v.co.z for v in base_grip.data.vertices)
    z_mid = (top_z + bot_z) / 2.0

    # Finger-groove band: real body depth at mid-height.
    body = [
        r for r in rows
        if abs(r[0] - z_mid) <= 0.25 and 0.35 <= r[3] <= 0.55
    ]
    if not body:
        body = [r for r in rows if 0.35 <= r[3] <= 0.55]
    if not body:
        body = [r for r in rows if r[3] > 0.25]

    front_mid = sum(r[1] for r in body) / len(body)
    rear_mid = sum(r[2] for r in body) / len(body)
    width = sum(r[3] for r in body) / len(body)

    # Front-strap polyline: body min-X per Z (already shelf-free).
    strap = []
    for z, front_x, rear_x, depth in rows:
        if z < bot_z + 0.03 or z > top_z - 0.005:
            continue
        if depth < 0.12 and z < -0.9:
            continue
        strap.append((front_x, z))

    return {
        "strap": strap,
        "front_mid": front_mid,
        "rear_mid": rear_mid,
        "width": width,
        "top_z": top_z,
        "bot_z": bot_z,
        "z_mid": z_mid,
    }


def make_grip_fin(base_grip: bpy.types.Object) -> bpy.types.Object:
    """Featureless grip: the stock pistol grip plus a thin trapezoid fin on its back.

    The fin fills the space behind the grip so the thumb cannot wrap around it
    (thumb stays on the trigger-finger side), which is what makes a grip
    "featureless". Outside part only.
    """
    SHELF_CUT = -0.70  # ignore the forward mount shelf under the trigger guard
    verts = [v.co.copy() for v in base_grip.data.vertices if v.co.x >= SHELF_CUT]
    top_z = max(v.z for v in verts)
    bot_z = min(v.z for v in verts)
    H = top_z - bot_z

    def rear_at(z: float, band: float = 0.04) -> float:
        pts = [v.x for v in verts if abs(v.z - z) <= band]
        return max(pts) if pts else max(v.x for v in verts)

    rear_top = rear_at(top_z - 0.06 * H)
    rear_bot = rear_at(bot_z + 0.10 * H)
    width_mid = rear_at(top_z - 0.5 * H) - min(v.x for v in verts if abs(v.z - (top_z - 0.5 * H)) <= 0.04)

    overlap = 0.05  # sink the fin into the grip so no gap shows anywhere
    top_len = 0.95 * width_mid
    bot_len = 0.45 * width_mid
    fin_top = top_z - 0.01
    fin_bot = bot_z + 0.01  # reach the bottom of the grip
    # Front edge follows the grip's back strap at each height (bottom -> top).
    steps = 12
    strap = []
    for i in range(steps + 1):
        z = fin_bot + (fin_top - fin_bot) * i / steps
        strap.append((rear_at(z) - overlap, z))
    rear_top = strap[-1][0] + overlap
    rear_bot = strap[0][0] + overlap
    profile = [(rear_top + top_len, fin_top), (rear_bot + bot_len, fin_bot)] + strap
    fin = extrude_xz_profile("_grip_fin_plate", profile, AXIS_Y, 0.25 * UNITS_PER_INCH, bevel=0.006)

    grip = duplicate_mesh(base_grip, "grip.fin")
    bm = bmesh.new()
    bm.from_mesh(grip.data)
    bm.from_mesh(fin.data)
    bm.to_mesh(grip.data)
    bm.free()
    bpy.data.objects.remove(fin, do_unlink=True)
    grip.name = "grip.fin"
    grip.data.name = "grip.fin"
    print(f"grip.fin trapezoid fin top_len={top_len:.3f} bot_len={bot_len:.3f} rear_top={rear_top:.3f} rear_bot={rear_bot:.3f}")
    return grip


def make_muzzle_brake() -> bpy.types.Object:
    """Ported muzzle brake with side ports; same attach as base muzzle."""
    bm = bmesh.new()
    length = abs(MUZZLE_END_X - BARREL_MUZZLE_X)
    cx = (MUZZLE_END_X + BARREL_MUZZLE_X) / 2
    # Body slightly larger than barrel.
    cyl(bm, cx, BARREL_AXIS_Y, BARREL_AXIS_Z, 0.095, length, axis="X", segments=14)
    # Side baffles / port lips on ±Y (right/left).
    for sign in (-1.0, 1.0):
        box(bm, cx - 0.05, BARREL_AXIS_Y + sign * 0.10, BARREL_AXIS_Z, 0.28, 0.04, 0.12)
        box(bm, cx + 0.12, BARREL_AXIS_Y + sign * 0.10, BARREL_AXIS_Z, 0.18, 0.04, 0.12)
    # Top port cut suggestion (raised lip).
    box(bm, cx, BARREL_AXIS_Y, BARREL_AXIS_Z + 0.09, 0.35, 0.10, 0.03)
    return mesh_object("muzzle.brake", bm)


def make_muzzle_thread_protector() -> bpy.types.Object:
    """Short knurled thread-protector cap at the barrel muzzle shoulder."""
    bm = bmesh.new()
    length = 0.22
    cx = BARREL_MUZZLE_X - length / 2
    cyl(bm, cx, BARREL_AXIS_Y, BARREL_AXIS_Z, 0.088, length, axis="X", segments=16)
    # Knurl ridges (exterior only).
    for i in range(8):
        ang = i * (math.pi / 4)
        oy = math.cos(ang) * 0.090
        oz = math.sin(ang) * 0.090
        box(bm, cx, BARREL_AXIS_Y + oy, BARREL_AXIS_Z + oz, length * 0.85, 0.018, 0.018)
    return mesh_object("muzzle.threadProtector", bm)


def make_front_sight(name: str, with_lug: bool) -> bpy.types.Object:
    """A2 triangle front sight base on the barrel, just ahead of the shroud end."""
    bm = bmesh.new()
    # Gas-block / FSB sits near the front of the carbine shroud.
    base_x = -3.95
    # Triangular sight base (stepped boxes approximating the A2 triangle).
    box(bm, base_x, BARREL_AXIS_Y, BARREL_AXIS_Z + 0.12, 0.28, 0.14, 0.10)
    box(bm, base_x, BARREL_AXIS_Y, BARREL_AXIS_Z + 0.28, 0.22, 0.10, 0.22)
    box(bm, base_x, BARREL_AXIS_Y, BARREL_AXIS_Z + 0.48, 0.14, 0.06, 0.22)
    # Sight ears.
    for sign in (-1.0, 1.0):
        box(bm, base_x, BARREL_AXIS_Y + sign * 0.055, BARREL_AXIS_Z + 0.58, 0.12, 0.03, 0.16)
    # Post.
    cyl(bm, base_x, BARREL_AXIS_Y, BARREL_AXIS_Z + 0.62, 0.012, 0.10, axis="Z", segments=6)
    # Clamp around barrel.
    cyl(bm, base_x, BARREL_AXIS_Y, BARREL_AXIS_Z, 0.095, 0.22, axis="X", segments=12)
    if with_lug:
        # Bayonet lug below the FSB (exterior only).
        box(bm, base_x - 0.02, BARREL_AXIS_Y, BARREL_AXIS_Z - 0.14, 0.20, 0.08, 0.10)
        box(bm, base_x + 0.06, BARREL_AXIS_Y, BARREL_AXIS_Z - 0.18, 0.10, 0.06, 0.06)
    return mesh_object(name, bm)


def make_carry_handle() -> bpy.types.Object:
    """A2 carry handle from side profile: open arch + rear-sight housing on the rail."""
    # Rail deck ≈ z 0.56–0.78; seat the base on that deck. Covers the flip-up rear sight
    # region near the rear of the upper (the sight stays in the upper mesh — scene hides nothing).
    x0, x1 = -1.85, -0.35
    z0 = 0.58  # seat on the rail deck (rail top ≈ 0.56–0.78)
    # Outer silhouette: open arch with rear-sight housing at the back.
    outer = [
        (x0, z0),
        (x0 + 0.06, z0 + 0.10),
        (x0 + 0.14, z0 + 0.38),          # front riser
        (x1 - 0.40, z0 + 0.42),          # top of handle
        (x1 - 0.08, z0 + 0.50),          # into rear-sight housing
        (x1, z0 + 0.50),
        (x1, z0 + 0.12),
        (x1 - 0.10, z0),
    ]
    width = 0.95 * UNITS_PER_INCH
    handle = extrude_xz_profile("carryHandle.a2", outer, AXIS_Y, width, bevel=0.008)
    # Hollow the arch: cut a rectangular tunnel through the handle body.
    bm = bmesh.new()
    arch = [
        (x0 + 0.22, z0 + 0.10),
        (x0 + 0.28, z0 + 0.34),
        (x1 - 0.42, z0 + 0.38),
        (x1 - 0.38, z0 + 0.10),
    ]
    hole = extrude_xz_profile("_carry_hole", arch, AXIS_Y, width + 0.04, bevel=0.0)
    boolean_difference(handle, hole)
    # Rear-sight ears on the housing.
    bm = bmesh.new()
    for sign in (-1.0, 1.0):
        box(bm, x1 - 0.12, AXIS_Y + sign * 0.07, z0 + 0.48, 0.22, 0.03, 0.14)
    ears = mesh_object("_carry_ears", bm)
    bpy.ops.object.select_all(action="DESELECT")
    handle.select_set(True)
    ears.select_set(True)
    bpy.context.view_layer.objects.active = handle
    bpy.ops.object.join()
    result = bpy.context.view_layer.objects.active
    result.name = "carryHandle.a2"
    result.data.name = "carryHandle.a2"
    return result


def make_magazine_10(base_mag: bpy.types.Object) -> bpy.types.Object:
    """Shorter 10-round magazine body; same well interface, reduced depth."""
    obj = duplicate_mesh(base_mag, "magazine.10")
    # Base mag z spans roughly [-0.564, 0.137]. Keep the top ~0.25 of height; compress the rest.
    zs = [v.co.z for v in obj.data.vertices]
    z_min, z_max = min(zs), max(zs)
    top_keep = z_max - 0.18
    # 10-round stick is roughly 55% the stick length of a 30-round body below the well.
    scale_below = 0.52
    for vert in obj.data.vertices:
        if vert.co.z < top_keep:
            vert.co.z = top_keep + (vert.co.z - top_keep) * scale_below
    obj.data.update()
    return obj


def make_mag_lock() -> bpy.types.Object:
    """Small exterior block over the mag-release button on the right side of the LOWER."""
    # ~1 in (along X) × 0.6 in (Z) × 0.3 in (proud of the side).
    sx = 1.0 * UNITS_PER_INCH
    sy = 0.3 * UNITS_PER_INCH
    sz = 0.6 * UNITS_PER_INCH
    # Cover the mag-release button: just above and behind the magwell front, on the LOWER.
    cx = MAG_WELL_FRONT_X + sx * 0.22  # closer to the well front / button
    cy = LOWER_MAX_Y + sy * 0.5
    cz = -0.10  # stay on the lower, below the upper seam
    bm = bmesh.new()
    box(bm, cx, cy, cz, sx, sy, sz)
    return mesh_object("magLock.block", bm)


def mesh_fingerprint(obj: bpy.types.Object) -> tuple:
    """Stable fingerprint so stock swaps cannot silently mutate other parts."""
    return (
        len(obj.data.vertices),
        tuple(round(c, 6) for v in obj.data.vertices for c in (v.co.x, v.co.y, v.co.z)),
    )


def build_labeled_grid(render_dir: Path, names: list[str]) -> None:
    """Assemble a labeled grid from the per-variant side renders (system Pillow)."""
    import subprocess
    import textwrap

    script = textwrap.dedent(
        f"""
        from pathlib import Path
        from PIL import Image, ImageDraw, ImageFont

        rend = Path({str(render_dir)!r})
        names = {names!r}
        cells = [("00_base.png", "base")]
        for i, name in enumerate(names, start=1):
            cells.append((f"{{i:02d}}_{{name.replace('.', '_')}}.png", name))

        thumb_w, thumb_h = 480, 180
        label_h = 28
        cols = 4
        rows = (len(cells) + cols - 1) // cols
        grid = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + label_h)), (18, 18, 18))
        draw = ImageDraw.Draw(grid)
        try:
            font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 16)
        except Exception:
            font = ImageFont.load_default()

        for idx, (fname, label) in enumerate(cells):
            path = rend / fname
            if not path.exists():
                continue
            im = Image.open(path).convert("RGBA")
            # Letterbox into the thumb.
            scale = min(thumb_w / im.width, thumb_h / im.height)
            nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
            im = im.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (thumb_w, thumb_h), (18, 18, 18, 255))
            canvas.paste(im, ((thumb_w - nw) // 2, (thumb_h - nh) // 2), im)
            col, row = idx % cols, idx // cols
            x, y = col * thumb_w, row * (thumb_h + label_h)
            grid.paste(canvas.convert("RGB"), (x, y))
            draw.rectangle([x, y + thumb_h, x + thumb_w, y + thumb_h + label_h], fill=(28, 28, 28))
            draw.text((x + 8, y + thumb_h + 5), label, fill=(220, 220, 220), font=font)

        out = rend / "99_composite_variants.png"
        grid.save(out)
        print(f"Wrote labeled grid {{out}}")
        """
    )
    subprocess.run(["python3", "-c", script], check=True)


def setup_render_scene(width: int = 1600, height: int = 600) -> bpy.types.Object:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    if hasattr(scene, "eevee"):
        # Quiet defaults; available attrs vary by Blender version.
        for attr, value in (("taa_render_samples", 16), ("use_gtao", True)):
            if hasattr(scene.eevee, attr):
                setattr(scene.eevee, attr, value)
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"

    cam_data = bpy.data.cameras.new("variants_cam")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 9.2
    cam = bpy.data.objects.new("variants_cam", cam_data)
    bpy.context.collection.objects.link(cam)
    # Side view: look from +Y at the rifle's left profile (Z up, muzzle -X).
    cam.location = ( -1.8, 8.0, 0.05)
    cam.rotation_euler = (math.pi / 2, 0.0, math.pi)
    scene.camera = cam

    for name, loc, energy in (
        ("key", (-3.0, 5.0, 6.0), 1200.0),
        ("fill", (4.0, 2.0, 3.0), 600.0),
        ("rim", (-2.0, -4.0, 2.0), 400.0),
    ):
        light_data = bpy.data.lights.new(name=f"L_{name}", type="AREA")
        light_data.energy = energy
        light_data.size = 4.0
        light = bpy.data.objects.new(f"L_{name}", light_data)
        light.location = loc
        bpy.context.collection.objects.link(light)

    mat = bpy.data.materials.new("variant_preview")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.322, 0.467, 0.604, 1.0)  # #52779a
    bsdf.inputs["Roughness"].default_value = 0.5
    bsdf.inputs["Metallic"].default_value = 0.35
    mat.node_tree.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def assign_mat(obj: bpy.types.Object, mat: bpy.types.Material) -> None:
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def render_to(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print(f"Rendered {path}")


def main() -> None:
    # Bake oriented base parts for measurement, duplication, and verification renders.
    bases = {name: build_base_part(name, sources) for name, sources in PART_SOURCES.items()}

    variants: dict[str, bpy.types.Object] = {}
    muzzle_attach: dict[str, list[float]] = {}

    variants["grip.fin"] = make_grip_fin(bases["grip"])
    variants["stock.fixedA2"] = make_stock_fixed_a2()
    variants["stock.featureless"] = make_stock_featureless()
    variants["muzzle.birdcage"] = duplicate_mesh(bases["muzzle"], "muzzle.birdcage")
    variants["muzzle.brake"] = make_muzzle_brake()
    variants["muzzle.threadProtector"] = make_muzzle_thread_protector()
    variants["frontSight.a2"] = make_front_sight("frontSight.a2", with_lug=False)
    variants["frontSight.a2Lug"] = make_front_sight("frontSight.a2Lug", with_lug=True)
    variants["carryHandle.a2"] = make_carry_handle()
    variants["magazine.10"] = make_magazine_10(bases["magazine"])
    variants["magLock.block"] = make_mag_lock()

    barrel20, attach20 = scale_barrel_length(bases["barrel"], "barrel.20", 20.0)
    barrel145, attach145 = scale_barrel_length(bases["barrel"], "barrel.14_5", 14.5)
    variants["barrel.20"] = barrel20
    variants["barrel.14_5"] = barrel145
    muzzle_attach["barrel.20"] = attach20
    muzzle_attach["barrel.14_5"] = attach145

    replaces = {
        "grip.fin": "grip",
        "stock.fixedA2": "stock",
        "stock.featureless": "stock",
        "muzzle.birdcage": "muzzle",
        "muzzle.brake": "muzzle",
        "muzzle.threadProtector": "muzzle",
        "frontSight.a2": "add",
        "frontSight.a2Lug": "add",
        "carryHandle.a2": "add",
        "magazine.10": "magazine",
        "magLock.block": "add",
        "barrel.20": "barrel",
        "barrel.14_5": "barrel",
    }

    keepers = set(bases.values()) | set(variants.values())
    # Drop every source mesh / light / camera from the .blend so they cannot ghost
    # into the export selection or the verification renders. Never save the .blend.
    for obj in list(bpy.context.scene.objects):
        if obj not in keepers:
            bpy.data.objects.remove(obj, do_unlink=True)

    # --- Export variants only -------------------------------------------------
    bpy.ops.object.select_all(action="DESELECT")
    for obj in variants.values():
        obj.hide_render = False
        obj.hide_viewport = False
        obj.hide_set(False)
        obj.select_set(True)
    for obj in bases.values():
        obj.hide_render = True
        obj.hide_viewport = True
        obj.hide_set(True)
        obj.select_set(False)
    bpy.context.view_layer.objects.active = next(iter(variants.values()))

    OUTPUT_GLB.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT_GLB),
        export_format="GLB",
        use_selection=True,
        export_materials="NONE",
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_extras=False,
        export_yup=True,
    )
    print(f"Exported {OUTPUT_GLB}")

    # --- armoryParts.json (Y-up frame) ----------------------------------------
    catalog = {}
    for name, obj in variants.items():
        bmin, bmax = bbox_blender(obj)
        entry = {
            "replaces": replaces[name],
            "bbox": yup_bbox(bmin, bmax),
            "vertexCount": len(obj.data.vertices),
        }
        if name in muzzle_attach:
            entry["muzzleAttach"] = to_yup(muzzle_attach[name])
        if name == "carryHandle.a2":
            entry["sceneNote"] = (
                "Seated on the upper top rail over the flip-up rear sight. "
                "Hide nothing else — the rear sight is part of the upper mesh."
            )
        catalog[name] = entry

    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_JSON.write_text(json.dumps(catalog, indent=2) + "\n")
    print(f"Wrote {OUTPUT_JSON}")

    # --- Verification renders -------------------------------------------------
    preview_mat = setup_render_scene()
    for obj in list(bases.values()) + list(variants.values()):
        assign_mat(obj, preview_mat)

    RENDER_DIR.mkdir(parents=True, exist_ok=True)

    def show_only(visible: set[bpy.types.Object]) -> None:
        for obj in list(bases.values()) + list(variants.values()):
            on = obj in visible
            obj.hide_render = not on
            obj.hide_viewport = not on
            obj.hide_set(not on)

    base_set = set(bases.values())
    # Freeze fingerprints so a stock (or any) swap cannot move other base meshes.
    base_fps = {name: mesh_fingerprint(obj) for name, obj in bases.items()}

    show_only(base_set)
    render_to(RENDER_DIR / "00_base.png")

    sorted_names = sorted(variants.keys())
    for index, name in enumerate(sorted_names, start=1):
        obj = variants[name]
        # Stock / grip / etc. swaps only hide the replaced base part — never other bases.
        visible = set(base_set)
        replaced = replaces[name]
        if replaced != "add":
            visible.discard(bases[replaced])
        visible.add(obj)

        if name.startswith("barrel."):
            attach = muzzle_attach[name]
            muzzle = bases["muzzle"]
            delta = attach[0] - BARREL_MUZZLE_X
            saved = [v.co.copy() for v in muzzle.data.vertices]
            for vert in muzzle.data.vertices:
                vert.co.x += delta
            muzzle.data.update()
            show_only(visible | {muzzle})
            render_to(RENDER_DIR / f"{index:02d}_{name.replace('.', '_')}.png")
            for vert, co in zip(muzzle.data.vertices, saved):
                vert.co = co
            muzzle.data.update()
        else:
            show_only(visible)
            render_to(RENDER_DIR / f"{index:02d}_{name.replace('.', '_')}.png")

        for part_name, fp in base_fps.items():
            now = mesh_fingerprint(bases[part_name])
            if now != fp:
                raise RuntimeError(f"Base part {part_name!r} mutated while rendering {name!r}")

    build_labeled_grid(RENDER_DIR, sorted_names)

    # Close crop of grip.fin for round-2 QA (system Pillow).
    import subprocess
    import textwrap

    grip_crop = textwrap.dedent(
        f"""
        from pathlib import Path
        from PIL import Image
        rend = Path({str(RENDER_DIR)!r})
        base = Image.open(rend / "00_base.png").convert("RGB")
        fin = Image.open(rend / "06_grip_fin.png").convert("RGB")
        w, h = base.size
        # Grip sits mid-left in the side view (muzzle right).
        box = (int(w * 0.28), int(h * 0.32), int(w * 0.48), int(h * 0.92))
        pair = Image.new("RGB", (box[2] - box[0], (box[3] - box[1]) * 2 + 8), (12, 12, 12))
        pair.paste(base.crop(box), (0, 0))
        pair.paste(fin.crop(box), (0, box[3] - box[1] + 8))
        out = rend / "06_grip_fin_close.png"
        pair.save(out)
        fin.crop(box).save(rend / "06_grip_fin_close_only.png")
        print(f"Wrote {{out}}")
        """
    )
    subprocess.run(["python3", "-c", grip_crop], check=True)

    print("NODES:")
    for name in sorted_names:
        bmin, bmax = bbox_blender(variants[name])
        print(f"  {name} replaces={replaces[name]} bbox_bl={bmin}->{bmax} verts={len(variants[name].data.vertices)}")


main()
