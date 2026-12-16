from pathlib import Path
import re
import sys
import zipfile

root = Path(__file__).resolve().parent
src = root / 'addon' / 'FrostLedger'
toc = (src / 'FrostLedger.toc').read_text(encoding='utf-8-sig')
version = re.search(r'^## Version: (\d+\.\d+\.\d+)$', toc, re.M)[1]
if len(sys.argv)>1 and sys.argv[1] != 'v'+version:
    sys.exit('Tag and TOC version differ')
if not (root/'CHANGELOG.md').read_text(encoding='utf8').startswith('# '+version+'\n'):
    sys.exit('Update CHANGELOG.md before release')
files = ['FrostLedger.toc','Assistant.lua','FrostLedger.lua']
assert 'FrostLedger.lua' in toc.splitlines()
dest = root / ('MageAtlas-'+version+'.zip')
with zipfile.ZipFile(dest, 'w', compression=zipfile.ZIP_DEFLATED) as z:
    for name in files:
        z.write(src/name, 'FrostLedger/'+name)
with zipfile.ZipFile(dest) as z:
    assert z.testzip() is None
    for name in files:
        assert z.read('FrostLedger/'+name)==(src/name).read_bytes()
if len(sys.argv)==1:
    (root/'website'/'FrostLedger.zip').write_bytes(dest.read_bytes())
    (root/'website'/'MageAtlas.zip').write_bytes(dest.read_bytes())
    (root/'website'/dest.name).write_bytes(dest.read_bytes())
print(dest.name)

