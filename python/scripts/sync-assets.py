"""Refresh and verify bundled assets from the repository's reference templates."""
import hashlib
import json
from pathlib import Path
import shutil

root = Path(__file__).resolve().parents[2]
source = root / 'public/assets/templates'
target = root / 'python/pmd_converter/assets'
target.mkdir(parents=True, exist_ok=True)
manifest = json.loads((source / 'integrity.json').read_text())
for name, expected in manifest.items():
    data = (source / name).read_bytes()
    if len(data) != expected['bytes'] or hashlib.sha256(data).hexdigest() != expected['sha256']:
        raise ValueError(f'Source template checksum failed: {name}')
    (target / name).write_bytes(data)
shutil.copyfile(source / 'integrity.json', target / 'integrity.json')
shutil.copyfile(root / 'python/THIRD_PARTY.md', target / 'NOTICES.md')
print(f'Verified and copied {len(manifest)} template assets')
