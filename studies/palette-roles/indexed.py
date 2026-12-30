"""Small indexed PNG writer and reader for the trusted fixtures in this study.

Only 4/8 bits, noninterlaced color type 3. No profile conversion. MIT.
"""

import struct
import zlib
from dataclasses import dataclass

SIGNATURE = b"\x89PNG\r\n\x1a\n"


def demand(condition, reason):
    if not condition:
        raise ValueError(reason)


@dataclass(frozen=True)
class Image:
    width: int
    height: int
    colors: tuple       # one four-byte RGBA value per palette slot
    slots: bytes        # one byte per pixel in row order, even for a 4-bit file

    def __post_init__(self):
        demand(0 < self.width <= 2048 and 0 < self.height <= 2048, "internal crop size")
        demand(len(self.slots) == self.width * self.height, "pixel count")
        demand(1 <= len(self.colors) <= 256 and all(len(c) == 4 for c in self.colors),
               "palette")
        demand(max(self.slots) < len(self.colors), "unknown slot")

    def rgba(self):
        return b"".join(map(self.colors.__getitem__, self.slots))

    def paint(self, index, ink):
        palette = list(self.colors)
        palette[index] = ink
        return Image(self.width, self.height, tuple(palette), self.slots)


def chunk(key, buf):
    return struct.pack(">I", len(buf)) + key + buf + struct.pack(">I", zlib.crc32(key + buf))


def pack(row):
    if len(row) & 1:
        row += b"\0"
    return bytes(a * 16 + b for a, b in zip(row[::2], row[1::2]))


def encode(image, bits=None):
    if bits is None:
        bits = 4 if len(image.colors) <= 16 else 8
    demand(bits in (4, 8) and len(image.colors) <= (1 << bits), "bit depth")
    header = struct.pack(">IIBBBBB", image.width, image.height, bits, 3, 0, 0, 0)
    colors = b"".join(c[:3] for c in image.colors)
    alpha = bytes(c[3] for c in image.colors).rstrip(b"\xff")
    parts = [SIGNATURE, chunk(b"IHDR", header), chunk(b"PLTE", colors)]
    if alpha:
        parts.append(chunk(b"tRNS", alpha))
    data = bytearray()
    for offset in range(0, len(image.slots), image.width):
        row = image.slots[offset:offset+image.width]
        data.append(0)  # no scanline filter
        data.extend(pack(row) if bits == 4 else row)
    stream = zlib.compress(bytes(data), 9)
    parts.extend([chunk(b"IDAT", stream), chunk(b"IEND", b"")])
    return b"".join(parts)


def read_chunks(data):
    demand(data.startswith(SIGNATURE), "signature")
    cursor = len(SIGNATURE)
    while cursor < len(data):
        demand(cursor + 12 <= len(data), "truncated chunk header")
        size, kind = struct.unpack_from(">I4s", data, cursor)
        end = cursor + 8 + size
        demand(end + 4 <= len(data), "truncated chunk")
        buf = data[cursor+8:end]
        expected = struct.unpack_from(">I", data, end)[0]
        demand(zlib.crc32(kind + buf) == expected, "chunk checksum")
        cursor = end + 4
        yield kind, buf


def unfilter(kind, src, prev):
    """Each filter operates on bytes, including when one byte holds two pixels."""
    demand(kind in range(5), "unknown filter")
    if kind == 0:
        return src
    row = bytearray()
    for x, byte in enumerate(src):
        a = row[-1] if row else 0
        b = prev[x]
        c = prev[x - 1] if x else 0
        if kind == 4:
            estimate = a + b - c
            delta = min((a, b, c), key=lambda v: abs(v - estimate))
        else:
            delta = (a, b, (a+b)//2)[kind-1]
        row.append((byte + delta) % 256)
    return bytes(row)


def decode(data):
    items = list(read_chunks(data))
    kinds = [name for name, _ in items]
    demand(kinds[:2] == [b"IHDR", b"PLTE"] and kinds[-1] == b"IEND" and
           not items[-1][1], "expected study PNG")
    demand(len(items[0][1]) == 13, "IHDR size")
    w, h, bits, mode, compression, filters, interlace = struct.unpack(">IIBBBBB", items[0][1])
    demand(0 < w <= 2048 and 0 < h <= 2048 and bits in (4, 8) and
           (mode, compression, filters, interlace) == (3, 0, 0, 0), "unsupported encoding")
    rgb = items[1][1]
    count, extra = divmod(len(rgb), 3)
    demand(0 < count <= 1 << bits and extra == 0, "PLTE size")
    alpha = b""
    start = 2
    if kinds[start] == b"tRNS":
        alpha = items[start][1]
        demand(0 < len(alpha) <= count, "tRNS size")
        start += 1
    alpha = alpha.ljust(count, b"\xff")
    palette = tuple(rgb[3*i:3*i+3] + bytes([a]) for i, a in enumerate(alpha))
    blocks = items[start:-1]
    demand(blocks and all(name == b"IDAT" for name, _ in blocks),
           "only contiguous IDAT in study files")
    stride = (w * bits + 7) // 8
    length = h * (1 + stride)
    stream = zlib.decompressobj()
    raw = stream.decompress(b"".join(buf for _, buf in blocks), length+1)
    demand(len(raw) == length and stream.eof and not stream.unused_data, "scanline size")
    previous = bytes(stride)
    pixels = bytearray()
    for y in range(h):
        pos = y * (stride + 1)
        row = unfilter(raw[pos], raw[pos+1:pos+1+stride], previous)
        previous = row
        if bits == 4:
            pixels.extend((row[x//2] >> (4 if x % 2 == 0 else 0)) & 15 for x in range(w))
        else:
            pixels.extend(row)
    return Image(w, h, palette, bytes(pixels))
