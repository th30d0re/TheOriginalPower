"""Score a model built from a drawing against the reference STEP.

  cadenv/bin/python compare_step.py <reference.step> <candidate.step> [--align] [--tol 0.1]

Both files in mm. Reports volume, surface area, bounding box, and surface deviation in both directions
(sampled points on one surface to the nearest point on the other): mean, 95th percentile, max (Hausdorff).
--align first fits the candidate onto the reference (centroid + principal axes, then ICP), for drawings
whose origin differs from the CAD part. Without it the frames must already match.
"""
import sys, numpy as np, trimesh
from build123d import import_step, export_stl

args = [a for a in sys.argv[1:] if not a.startswith('--')]
align = '--align' in sys.argv
tol = float(sys.argv[sys.argv.index('--tol') + 1]) if '--tol' in sys.argv else 0.1
if '--tol' in sys.argv: args.remove(sys.argv[sys.argv.index('--tol') + 1])
ref_p, cand_p = args[:2]

def load(path):
    shape = import_step(path)
    out = path + '.cmp.stl'
    export_stl(shape, out, tolerance=0.01, angular_tolerance=0.05)
    return shape, trimesh.load(out, force='mesh')

ref_s, ref = load(ref_p); cand_s, cand = load(cand_p)
if align:
    m, _ = trimesh.registration.mesh_other(cand, ref, samples=4000, scale=False, icp_first=20, icp_final=80)
    cand.apply_transform(m)

def dev(a, b, n=60000):
    pts = a.sample(n)
    _, d, _ = trimesh.proximity.closest_point(b, pts)
    return d

d1, d2 = dev(cand, ref), dev(ref, cand)
d = np.concatenate([d1, d2])
row = lambda name, r, c: print(f'{name:<10} ref {r:>12.3f}  cand {c:>12.3f}  diff {c - r:+.3f} ({(c - r) / r * 100:+.2f}%)')
row('volume', ref_s.volume, cand_s.volume)
row('area', ref_s.area, cand_s.area)
rb, cb = ref.extents, cand.extents
for i, ax in enumerate('xyz'):
    row('size ' + ax, rb[i], cb[i])
print(f'deviation mm: mean {d.mean():.3f}  p95 {np.percentile(d, 95):.3f}  max {d.max():.3f}'
      f'  (cand->ref max {d1.max():.3f}, ref->cand max {d2.max():.3f})')
print(f'within {tol} mm: {np.mean(d <= tol) * 100:.1f}% of sampled surface')
print('PASS' if np.percentile(d, 95) <= tol else 'FAIL', f'(p95 <= {tol} mm)')
