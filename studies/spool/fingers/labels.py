"""Read the small AllLifts label tables, without downloading full recording archives."""

from concurrent.futures import ThreadPoolExecutor
from csv import DictReader
from decimal import Decimal as D, ROUND_HALF_UP
from hashlib import sha256
from io import BytesIO
from math import isfinite
from pathlib import Path
from struct import unpack_from
from urllib.request import Request, urlopen
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
KEYS = ("tReplace", "tIndRelease", "tThuRelease", "tBothReleased", "Dur_Release")


class RemoteMember:
    """Seek within the central directory and the named member, all in memory."""

    def __init__(self, file_id, size):
        self.url = "https://api.figshare.com/v2/file/download/" + str(int(file_id))
        self.size = int(size)
        self.at = 0
        self.start = self.size - 16384
        self.cache = self.chunk(self.start, self.size)

    def chunk(self, a, b):
        if not (0 <= a < b <= self.size and b-a < 300000):
            raise ValueError("Unexpected archive extent")
        req = Request(self.url, headers={"Range": f"bytes={a}-{b-1}"})
        with urlopen(req, timeout=45) as r:
            if r.status != 206 or r.headers["Content-Range"] != f"bytes {a}-{b-1}/{self.size}":
                raise IOError("This server did not honor the requested byte range")
            data = r.read(b-a+1)
            if len(data) != b-a:
                raise IOError("Truncated archive member")
            return data

    def seekable(self):
        return True

    def tell(self):
        return self.at

    def seek(self, n, whence=0):
        self.at = (0, self.at, self.size)[whence]+n
        if not 0 <= self.at <= self.size:
            raise IOError("Seek outside archive")
        return self.at

    def read(self, n=-1):
        a = self.at
        b = self.size if n < 0 else min(self.size, a+n)
        if b <= a:
            return b""
        if not (self.start <= a and b <= self.start+len(self.cache)):
            raise IOError("Unexpected read outside table or directory")
        self.at = b
        return self.cache[a-self.start:b-self.start]

    def summary(self, name):
        with ZipFile(self) as z:
            entry, = [e for e in z.infolist() if e.filename.split("/")[-1] == name]
            if entry.file_size > 160000:
                raise ValueError("Expected a compact MAT summary")
            off = entry.header_offset
            header = self.chunk(off, off+30)
            length, extra = unpack_from("<HH", header, 26)
            self.start = off
            self.cache = header + self.chunk(off+30, off+30+length+extra+entry.compress_size)
            return z.read(entry)


def fetch(data):
    source, info = data
    name = info["archive"] + "_AllLifts.mat"
    if source == "online":
        content = RemoteMember(info["file"], info["bytes"]).summary(name)
    else:
        content = (Path(source) / name).read_bytes()
    if sha256(content).hexdigest() != info["sha256"]:
        raise ValueError(f"Wrong or incomplete table for {name}")
    return content


def microseconds(t):
    if not isfinite(t):
        return None
    return int((D(str(float(t))) * 10**6).to_integral_value(rounding=ROUND_HALF_UP))


def read_archives(source):
    from scipy.io import loadmat
    with (HERE / "archives.tsv").open(encoding="utf8") as f:
        files = list(DictReader(f, delimiter="\t"))
    if len(files) != 12:
        raise ValueError("Expected twelve archives")
    with ThreadPoolExecutor(3) as pool:
        for data in pool.map(fetch, [(source, entry) for entry in files]):
            p = loadmat(BytesIO(data), variable_names=["P"], simplify_cells=True)["P"]
            columns = list(p["ColNames"])
            order = [columns.index(k) for k in KEYS]
            yield [tuple(microseconds(row[i]) for i in order) for row in p["AllLifts"]]
