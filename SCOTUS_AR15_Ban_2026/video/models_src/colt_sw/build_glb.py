"""M4 for the armory: stage-os/public/assets/models/ar15_colt.glb and its kit ar15_colt_parts.glb.

Source: the SolidWorks 2018 assembly GFiles/AR/AR15 Complete/COLT AR-15A3.SLDASM and its part files.
OpenSW (tools/OpenSW, AGPL-3.0, its own clone, not in git) reads the files. The assembly gives the position
of each part. Each part file gives its stored display mesh. Outside parts only: no hammer, sear, bolt, springs or buffer.

  .venv/bin/python SCOTUS_AR15_Ban_2026/video/models_src/colt_sw/build_glb.py     (about 10 seconds)

The magazine is switched off in the assembly, so the magazine of ar15_cad.glb is used.
Frame: the same as ar15_cad.glb. Decimetres, muzzle -X, up +Y, left side +Z, bore on the X axis.
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / 'tools/OpenSW/src'))
sys.path.append(str(next((ROOT / 'tools/OpenSW/.venv/lib').glob('python3*')) / 'site-packages'))
import numpy as np
import trimesh
from sldprt.assembly import _faces, read_assembly
from sldprt.container import open_container

SRC = Path.home() / 'GFiles/AR/AR15 Complete'
MODELS = ROOT / 'SCOTUS_AR15_Ban_2026/stage-os/public/assets/models'
SLOTS = {
    'lower': ['AR-15A3 LOWER', 'TRIGGER GUARD', 'TRIGGER GUARD SET PIN', 'REAR PIVOT PIN', 'FRONT PIVOT PIN', 'SAFETY SWITCH',
              'MAG RELEASE BAR', 'MAG RELEASE BUTTON', 'SLIDE RELEASE', 'SLIDE RELEASE PIN', 'TRIGGER'],
    'tube': ['BUFFER TUBE', 'BUFFER TUBE NUT', 'BUFFER TUBE ROTATION LOCK'],
    'stock': ['AR15-main stock', 'STOCK LATCH', 'AR15-stock swivel1', 'AR15-stock swivel screw', 'AR15-stock bolt',
              'AR15-stock bolt nut', 'AR15-stock pin'],
    'grip': ['Grip'],
    'upper': ['M4-upper receiver', 'AR15-foward assist', 'AR15-foward assit pin', 'AR15-charging handle',
              'AR15-charge handle latch', 'AR15-eject port cover'],
    'shroud': ['M4-handguard half', 'M4-handguard cap', 'FRONT STOCK RELEASE', 'AR15-barrel nut'],
    'muzzle': ['AR15-flash hider 2'],
    'barrel': ['M4-barrel', 'AR15-barrel extention', 'AR15-barrel screw nut', 'AR15-front sight', 'AR15-front sight post',
               'AR15-sling swivel', 'AR15-sling pin'],
}
SLOT_OF = {part.lower(): slot for slot, parts in SLOTS.items() for part in parts}
# Metres in the assembly to the stage frame: the bore line is at y 15.95 mm, z -11.5 mm.
SHIFT = np.array([0.009, -0.01595, 0.0115])


def display_mesh(name):
    data = next(b.data for b in open_container(SRC / name).blobs if b.name == 'Contents/DisplayLists')
    return name, np.array([t for face in _faces(data, 0, len(data)) for t in face], dtype=float)


def smooth(points):
    mesh = trimesh.Trimesh(points.reshape(-1, 3), np.arange(len(points) * 3).reshape(-1, 3), process=True)
    mesh.update_faces(mesh.unique_faces() & mesh.nondegenerate_faces())
    out = trimesh.graph.smooth_shade(mesh, angle=np.radians(35))
    return trimesh.Trimesh(out.vertices, out.faces, vertex_normals=out.vertex_normals, process=False)


def save(path, parts):
    scene = trimesh.Scene()
    for name, mesh in parts.items():
        scene.add_geometry(mesh, node_name=name, geom_name=name)
        print(f'  {name:16s}{len(mesh.faces):7d} faces', mesh.bounds.round(3).tolist())
    path.write_bytes(scene.export(file_type='glb', include_normals=True))
    print(path.name, round(path.stat().st_size / 1e6, 1), 'MB')


def main():
    disk = {f.lower(): f for f in os.listdir(SRC)}
    placed = [(c, SLOT_OF[Path(c.fichier).stem.lower()]) for c in read_assembly(SRC / 'COLT AR-15A3.SLDASM').composants
              if not c.supprime and Path(c.fichier).stem.lower() in SLOT_OF]
    missing = set(SLOT_OF) - {Path(c.fichier).stem.lower() for c, _ in placed}
    assert not missing, missing
    with ProcessPoolExecutor(4) as pool:
        meshes = dict(pool.map(display_mesh, sorted({disk[c.fichier.lower()] for c, _ in placed})))
    slots, lug = {}, None
    for c, slot in placed:
        m = np.array(c.matrice)
        tri = ((meshes[disk[c.fichier.lower()]].reshape(-1, 3) @ m[:9].reshape(3, 3) + m[9:12] + SHIFT) * 10).reshape(-1, 3, 3)
        if Path(c.fichier).stem.lower() == 'ar15-front sight':
            # The bayonet lug is part of the front sight. The armory colours it on its own.
            is_lug = (tri[:, :, 0].max(1) < -4.09) & (tri[:, :, 1].max(1) < -0.07)
            lug, tri = tri[is_lug], tri[~is_lug]
        slots.setdefault(slot, []).append(tri)
    parts = {slot: smooth(np.concatenate(slots[slot])) for slot in SLOTS}
    parts['magazine'] = trimesh.load(MODELS / 'ar15_cad.glb').geometry['magazine']
    save(MODELS / 'ar15_colt.glb', parts)
    save(MODELS / 'ar15_colt_parts.glb', {'barrel.14_5': parts['barrel'], 'frontSight.lug': smooth(lug)})


if __name__ == '__main__':
    main()
