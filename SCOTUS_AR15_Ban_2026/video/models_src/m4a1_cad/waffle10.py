"""Seat the Waffle Mag 2.0 baseplate on the AR Ten Round Mag Body (both meshed from the STEP files, mm).

  python3 waffle10.py <ten body STL> <baseplate STL> <out STL>

Waffle Mag 2.0 by Spooky (Det_Disp); original AR magazine model by Ivan.

The baseplate STEP is drawn already seated in the dovetail of the 30-round body (AR Mag Bottom Left/Right),
whose rails lean 16.864 deg. The ten-round body has the same rails, level. So the designer's own fit is kept:
the move below takes the 30-round rails onto the ten-round rails, and the plate goes with them.
Rail faces read from the STEP files, after the rotation (30-round -> ten-round):
  bottom      y -107.855 -> -30.757
  lip top     y -104.557 -> -27.459   z front   1.940 -> -12.530
  slot roof   y -100.807 -> -23.709   z front   3.540 -> -10.930
"""
import sys, struct, numpy as np

ANGLE, DY, DZ = np.radians(16.86405), 77.098, -14.470
DT = np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')])

def read(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[80:84])[0]
    return np.frombuffer(d[84:84 + n * 50], dtype=DT)['v'].astype(np.float64)

def write(p, tri):
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    rec = np.zeros(len(tri), dtype=DT); rec['n'], rec['v'] = n, tri
    open(p, 'wb').write(b'\0' * 80 + struct.pack('<I', len(tri)) + rec.tobytes())

body, plate, out = sys.argv[1:4]
t, b = read(body), read(plate)
c, s = np.cos(ANGLE), np.sin(ANGLE)
b = b @ np.array([[1, 0, 0], [0, c, s], [0, -s, c]]).T + [0, DY, DZ]
write(out, np.concatenate([t, b]))
floor = b.reshape(-1, 3); print('WAFFLE10 plate y %.2f..%.2f z %.2f..%.2f' % (floor[:, 1].min(), floor[:, 1].max(), floor[:, 2].min(), floor[:, 2].max()))
