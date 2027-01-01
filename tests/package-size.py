from pathlib import Path
from io import BytesIO
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
import json
paths = [Path("manifest.json"), *sorted(p for p in Path("src").rglob("*") if p.is_file())]
def build():
    buffer = BytesIO()
    with ZipFile(buffer, "w", compression=ZIP_DEFLATED, compresslevel=9) as z:
        for p in paths:
            info = ZipInfo(p.as_posix(), date_time=(1980,1,1,0,0,0))
            info.compress_type = ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, p.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    return buffer.getvalue()
a = build()
assert a == build()
with ZipFile(BytesIO(a)) as z:
    assert z.testzip() is None
    assert z.namelist() == [p.as_posix() for p in paths]
    assert all(z.read(p.as_posix()) == p.read_bytes() for p in paths)
print("ZIP_REFERENCE " + json.dumps({"files":len(paths),"sourceBytes":sum(p.stat().st_size for p in paths),"zipBytes":len(a),"sha256":sha256(a).hexdigest()}))
