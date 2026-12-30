"""Exercise the lighting replay's restricted PNG profile, also under python -O."""

from hashlib import sha256
from pathlib import Path
import struct
import sys
import unittest
from unittest.mock import Mock
import zlib

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "studies" / "light"))
import gauge
from packing.check import read

# Three pixels per row. Each line starts with its filter number. The middle
# pixel of the last row tests both Paeth ties and the upper-left predictor.
FILTERED = bytes.fromhex("""
    00 f8 01 80 10 82 ff 00 ff 00
    01 fb 00 08 11 f0 f7 15 66 8d
    02 07 ff ff f2 10 01 ce a9 ab
    03 01 83 fe 83 ff 02 d6 49 e9
    04 fe 01 ff fc 80 6e 08 3a 94
""")
RGB = bytes.fromhex("""
    f8 01 80 10 82 ff 00 ff 00
    fb 00 08 0c f0 ff 21 56 8c
    02 ff 07 fe 00 00 ef ff 37
    02 02 01 03 00 02 4f c8 05
    00 03 00 fc 80 6f 04 02 03
""")
HEADER = struct.pack(">IIBBBBB", 3, 5, 8, 2, 0, 0, 0)
STREAM = zlib.compress(FILTERED)
IDAT = gauge.chunk(b"IDAT", STREAM)
IEND = gauge.chunk(b"IEND", b"")


def sheet(header=HEADER, chunks=IDAT, end=IEND):
    return gauge.PNG + gauge.chunk(b"IHDR", header) + chunks + end


def decode(data, w=3, h=5):
    return gauge.unpack(Mock(read_bytes=lambda: data), w, h)


class StripTests(unittest.TestCase):
    def test_all_filters_and_original_sub(self):
        self.assertEqual(decode(sheet()), RGB)
        sub = zlib.compress(FILTERED[10:20] * 5)
        self.assertEqual(decode(sheet(chunks=gauge.chunk(b"IDAT", sub))), RGB[9:18] * 5)

    def test_dial_replay(self):
        path = "light/dial/center-broad-a.png"
        rgb = gauge.unpack(ROOT / "docs" / "media" / path)
        self.assertEqual((rgb[0], rgb[6384]), (195, 196))
        self.assertEqual(sha256(rgb).hexdigest(), read("png")[path]["rgb_sha256"])

    def test_dimensions_and_profile(self):
        for w, h in ((3, 6), (5, 3), (0, 5), (4001, 1000)):
            with self.subTest(w=w, h=h), self.assertRaises(ValueError):
                decode(sheet(), w, h)
        for i, value in enumerate([16, 6, 1, 1, 1], 8):
            header = bytearray(HEADER)
            header[i] = value
            with self.subTest(field=i), self.assertRaises(ValueError):
                decode(sheet(bytes(header)))

    def test_chunk_integrity(self):
        valid = sheet()
        split = gauge.chunk(b"IDAT", STREAM[:4]) + gauge.chunk(b"IDAT", STREAM[4:])
        invalid = [
            valid[1:],
            valid[:10],
            valid[:-1],
            valid + b"\0",
            sheet(chunks=split),
            sheet(chunks=gauge.chunk(b"pHYs", bytes(9)) + IDAT),
            sheet(end=gauge.chunk(b"IEND", b"\0")),
        ]
        for i in (32, len(valid) - len(IEND) - 1, len(valid) - 1):
            invalid.append(valid[:i] + bytes([valid[i] ^ 1]) + valid[i + 1:])
        for i, data in enumerate(invalid):
            with self.subTest(case=i), self.assertRaises(ValueError):
                decode(data)

    def test_exactly_one_complete_stream_and_valid_rows(self):
        invalid = [
            STREAM[:-1],
            STREAM + b"\0",
            STREAM + STREAM,
            zlib.compress(FILTERED[:-1]),
            zlib.compress(FILTERED + bytes(1000)),
            zlib.compress(FILTERED[:40] + b"\x05" + FILTERED[41:]),
        ]
        for i, data in enumerate(invalid):
            with self.subTest(case=i), self.assertRaises(ValueError):
                decode(sheet(chunks=gauge.chunk(b"IDAT", data)))


if __name__ == "__main__":
    unittest.main()
