"""Collect the outside accessories for the "all kinds of varieties" scenes in one file: ar15_options.glb.
Copies named meshes from the part files, unchanged. Run: python3 -I video/models_src/build_options.py"""
import json, struct
from pathlib import Path
M = Path(__file__).resolve().parents[2] / 'stage-os/public/assets/models'
TAKE = {
    'ar15_dd_parts.glb': ['stock.fixedA2', 'muzzle.threadProtector', 'muzzle.brake', 'magazine.10', 'grip.fin', 'carryHandle.a2', 'barrel.16', 'barrel.20', 'shroud.rifle'],
    'armory_more.glb': ['magazine.waffle20', 'magazine.waffle40', 'magazine.drum', 'muzzle.phantom', 'muzzle.suppressorMini', 'foregrip.angled', 'stock.sopmod', 'stock.minimal'],
}
out = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': []}
data = bytearray()

def load(f):
    b = f.read_bytes(); n = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + n]), b[28 + n:]

for f, names in TAKE.items():
    j, binary = load(M / f)
    def accessor(k):
        a = dict(j['accessors'][k]); v = dict(j['bufferViews'][a['bufferView']]); assert 'sparse' not in a
        while len(data) % 4: data.append(0)
        start = v.get('byteOffset', 0); chunk = binary[start:start + v['byteLength']]
        v.update(buffer=0, byteOffset=len(data)); data.extend(chunk); out['bufferViews'].append(v)
        a['bufferView'] = len(out['bufferViews']) - 1; out['accessors'].append(a); return len(out['accessors']) - 1
    for name in names:
        node = next(x for x in j['nodes'] if x.get('name') == name)
        prims = [{'attributes': {k: accessor(v) for k, v in p['attributes'].items() if k in ('POSITION', 'NORMAL')},
                  **({'indices': accessor(p['indices'])} if 'indices' in p else {}), 'mode': p.get('mode', 4)} for p in j['meshes'][node['mesh']]['primitives']]
        out['meshes'].append({'name': name, 'primitives': prims})
        out['nodes'].append({k: v for k, v in node.items() if k in ('name', 'translation', 'rotation', 'scale', 'matrix')} | {'mesh': len(out['meshes']) - 1})
        out['scenes'][0]['nodes'].append(len(out['nodes']) - 1)
while len(data) % 4: data.append(0)
out['buffers'] = [{'byteLength': len(data)}]
head = json.dumps(out, separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4)
body = struct.pack('<II', len(head), 0x4E4F534A) + head + struct.pack('<II', len(data), 0x004E4942) + bytes(data)
(M / 'ar15_options.glb').write_bytes(struct.pack('<4sII', b'glTF', 2, 12 + len(body)) + body)
print(len(out['nodes']), 'parts', round(len(body) / 1e6, 1), 'MB')
