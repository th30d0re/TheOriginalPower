"""A 30-round magazine limited to 5 rounds by a block, cut open -> stage-os/public/assets/models/ar15_block5.glb.

  .venv/bin/python SCOTUS_AR15_Ban_2026/video/models_src/build_block5.py

The body is the rifle model's own 30-round magazine with its near half removed. The follower is the CAD set's own.
The block, the spring and the cartridges are simple shapes for the picture. They are not measured parts.
Frame: decimetres, muzzle -X, up +Y, left +Z.
"""
import sys
from pathlib import Path

import numpy as np
import trimesh

sys.path.insert(0, str(Path(__file__).resolve().parent / 'colt_sw'))
from build_glb import MODELS, save, smooth  # noqa: E402

ROUNDS, RADIUS, ROW, STEP, SIDE = 5, .046, .081, .016, .049
BLOCK_TOP = -1.0


def part(file, name):
    s = trimesh.load(MODELS / file)
    t, g = s.graph[name]
    m = s.geometry[g].copy().apply_transform(t)
    m.merge_vertices()
    return m


mag = part('ar15_rail.glb', 'magazine')
follower = part('armory_mags.glb', 'follower.30')
mid_z = mag.bounds[:, 2].mean()


def span(y):
    """Front and back of the magazine at this height."""
    s = trimesh.intersections.mesh_plane(mag, [0, 1, 0], [0, y, 0])
    return s[..., 0].min(), s[..., 0].max()


ys = np.arange(-1.68, -.2, .04)
ends = np.array([span(y) for y in ys])
front, back = np.polyfit(ys, ends[:, 0], 3), np.polyfit(ys, ends[:, 1], 3)
line = lambda y: (np.polyval(front, y) + np.polyval(back, y)) / 2  # noqa: E731


def turned(profile, n=20):
    a = np.arange(n + 1) * 2 * np.pi / n
    ring = np.array([[(x, r * np.cos(k), r * np.sin(k)) for k in a] for x, r in profile])
    p, q, r, s = ring[:-1, :-1], ring[:-1, 1:], ring[1:, 1:], ring[1:, :-1]
    return np.concatenate([np.stack([p, q, r], 2).reshape(-1, 3, 3), np.stack([p, r, s], 2).reshape(-1, 3, 3)])


def coil(top, floor, turns, half=.2, side=.07, wire=.008, k=12):
    t = np.linspace(0, 1, int(turns * 48))
    y, q = top + (floor - top) * t, 2 * np.pi * turns * t
    r = (np.abs(np.cos(q)) ** 5 + np.abs(np.sin(q)) ** 5) ** (-1 / 5)
    path = np.stack([line(y) + half * r * np.cos(q), y, mid_z + side * r * np.sin(q)], 1)
    f = np.gradient(path, axis=0)
    u = np.cross(f, [0, 1, 0]); u /= np.linalg.norm(u, axis=1)[:, None]
    v = np.cross(f, u); v /= np.linalg.norm(v, axis=1)[:, None]
    w = np.arange(k + 1) * 2 * np.pi / k
    ring = path[:, None] + wire * (np.cos(w)[None, :, None] * u[:, None] + np.sin(w)[None, :, None] * v[:, None])
    p, q, r, s = ring[:-1, :-1], ring[:-1, 1:], ring[1:, 1:], ring[1:, :-1]
    return np.concatenate([np.stack([p, q, r], 2).reshape(-1, 3, 3), np.stack([p, r, s], 2).reshape(-1, 3, 3)])


def block():
    """A solid bar that follows the curve of the body, from its floor to BLOCK_TOP."""
    y = np.linspace(-1.70, BLOCK_TOP, 16)
    x0, x1 = np.polyval(front, y) + .06, np.polyval(back, y) - .06
    z0, z1 = mid_z - .08, mid_z + .08
    loop = np.stack([np.stack([x, y, np.full_like(y, z)], 1) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))], 1)
    tri = []
    for i in range(len(y) - 1):
        for j in range(4):
            a, b, c, d = loop[i, j], loop[i, (j + 1) % 4], loop[i + 1, (j + 1) % 4], loop[i + 1, j]
            tri += [(a, c, b), (a, d, c)]
    for e in (loop[0], loop[-1][::-1]):
        tri += [(e[0], e[1], e[2]), (e[0], e[2], e[3])]
    return np.array(tri)


top = follower.vertices[:, 1].max() + RADIUS + .002
case = turned([(.285, 0), (.285, .049), (.257, .049), (.234, RADIUS), (-.068, .043), (-.097, .03), (-.131, .03)])
tip = turned([(-.114, .029), (-.165, .029), (-.234, .019), (-.285, .0005)])
at = [np.array([line(-.25), top - (i // 2) * ROW - (i % 2) * STEP, mid_z + (SIDE if i % 2 == 0 else -SIDE)]) for i in range(ROUNDS)]
drop = at[-1][1] - top                                    # the follower stands under the last round
low = follower.triangles + [0, drop, 0]
half = trimesh.intersections.slice_mesh_plane(mag, [0, 0, -1], [0, 0, mid_z], cap=False)
save(MODELS / 'ar15_block5.glb', {
    'block5.body': smooth(half.triangles),
    'block5.block': smooth(block()),
    'block5.spring': smooth(coil(low[..., 1].max() - .124, BLOCK_TOP, 9)),
    'block5.follower': smooth(low),
    'block5.case': smooth(np.concatenate([case + p for p in at])),
    'block5.tip': smooth(np.concatenate([tip + p for p in at])),
})
print('rounds', [p.round(3).tolist() for p in at], 'follower drop', round(drop, 3))
