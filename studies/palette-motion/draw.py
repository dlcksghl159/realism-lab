"""Original indexed race art. One projection from the measured sequence."""
from binascii import crc32
from math import ceil, sqrt
from pathlib import Path
from struct import pack
import zlib

from bend import W, H, FILL, SWATCHES, Pose, address, ink, plans

HERE = Path(__file__).resolve().parent
FONT = dict(zip('0123456789LAPKMH/',
                ('75557', '26227', '71747', '71717', '55711', '74717', '74757', '71111',
                 '75757', '75717', '44447', '25755', '75744', '55655', '57755', '55755', '11244')))


class Canvas:
    def __init__(self, w=W, h=H, fill=0):
        self.w, self.h = w, h
        self.rows = [bytearray([fill])*w for _ in range(h)]

    def rect(self, x, y, w, h, k):
        a, b = max(x, 0), min(x+w, self.w)
        if b > a:
            for j in range(max(y, 0), min(y+h, self.h)):
                self.rows[j][a:b] = bytes([k])*(b-a)

    def line(self, x, y, u, v, k):
        n = max(abs(u-x), abs(v-y), 1)
        for i in range(n+1):
            self.rect(round(x+(u-x)*i/n), round(y+(v-y)*i/n), 1, 1, k)

    def poly(self, k, *points):
        ys = [v for _, v in points]
        for y in range(max(0, min(ys)), min(max(ys), self.h)):
            cuts = sorted(ceil(x+(y+.5-a)*(u-x)/(b-a)-.5)
                          for (x, a), (u, b) in zip(points, points[1:]+points[:1])
                          if min(a, b) <= y < max(a, b))
            for x, u in zip(cuts[::2], cuts[1::2]):
                self.rect(x, y, u-x, 1, k)

    def text(self, x, y, word, k, s=1):
        for char in word:
            for j, bits in enumerate(FONT[char]):
                for i in range(3):
                    if int(bits) & (4 >> i):
                        self.rect(x+i*s, y+j*s, s, s, k)
            x += 4*s


def hud():
    # 255 leaves the world intact. 254 is a stationary two-ink meter.
    c = Canvas(fill=255)
    c.poly(0, (6, 5), (73, 5), (67, 26), (6, 26))
    c.rect(6, 5, 3, 21, 28)
    c.text(12, 11, 'LAP', 28)
    c.text(29, 8, '02', 31, 2)
    c.text(48, 12, '/03', 6)
    c.rect(12, 21, 48, 2, 3)
    c.rect(12, 21, 24, 2, 254)
    c.poly(0, (187, 5), (250, 5), (250, 25), (181, 25))
    c.text(190, 9, '086', 31, 2)
    c.text(216, 12, 'KM/H', 30)
    c.rect(236, 5, 14, 20, 28)
    c.text(240, 10, '4', 0, 2)
    return {(x, y): v for y, row in enumerate(c.rows) for x, v in enumerate(row) if v != 255}


def hud_pixel(xy, k, phase):
    if k != 254:
        return k
    return ink(plans(2)['close'], address(*xy), phase)


def pine(c, x, y, h, dark, light):
    c.rect(x, y-h, max(1, h//14), h, dark)
    for i in range(3):
        w, tip = round(h*(.11+.046*i)), y-h+round(i*h*.18)
        base = tip+round(h*.47)
        c.poly(dark, (x, tip), (x+w+1, base), (x, base-2), (x-w, base))
        c.poly(light, (x, tip), (x+w, base-2), (x+1, base-5))


def valley(c):
    for y, shade in ((0, 17), (13, 18), (26, 19), (36, 20), (48, 21), (57, 22)):
        c.rect(0, y, W, H-y, shade)
    for y in range(-16, 17):
        w = round(sqrt(16**2-y*y))
        c.rect(184-w, 42+y, 2*w+1, 1, 7 if y < 6 else 23)
    for x, y, w, shade in ((76, 11, 35, 18), (92, 14, 54, 18), (2, 32, 60, 20),
                           (94, 30, 45, 20), (64, 33, 52, 21), (171, 43, 44, 22),
                           (148, 49, 37, 21), (186, 52, 25, 21), (212, 38, 37, 21)):
        c.rect(x, y, w, 1, shade)
    c.poly(19, (0, 78), (0, 46), (34, 29), (61, 49), (88, 39), (136, 62),
           (151, 56), (177, 65), (194, 58), (208, 60), (232, 41), (256, 57), (256, 84))
    c.poly(21, (232, 41), (231, 48), (225, 51), (226, 49), (211, 58))
    c.poly(17, (0, 51), (19, 37), (47, 57), (74, 64), (96, 57), (151, 71),
           (181, 66), (193, 69), (215, 55), (226, 56), (252, 33), (256, 31), (256, 91), (0, 91))
    c.poly(18, (252, 33), (238, 53), (237, 49), (221, 64), (226, 56))
    c.rect(0, 69, W, 23, 10)
    for i in range(11):
        c.rect(174 + (7*i)%16, 69+i, 3+(5*i)%13, 1, (7, 21, 12)[i%3])
        c.rect(126 + (11*i)%66, 69+i, 5+(9*i)%16, 1, 11)
    for x, y, k in ((188, 72, 15), (162, 73, 13), (182, 74, 14), (173, 76, 13)):
        c.rect(x, y, 4, 1, k)
    c.poly(2, (0, 47), (27, 52), (52, 64), (98, 72), (150, 70),
           (172, 76), (211, 82), (0, 92))
    c.poly(1, (0, 75), (129, 78), (179, 83), (210, 68), (241, 52),
           (256, 52), (256, 144), (0, 144))
    for i in range(12):
        pine(c, 205+5*i, 81-i*2, 8+(7*i)%12, 1, 8)
    for i in range(13):
        pine(c, 5*i, 84-i%4, 18+(i*13)%22, 8, 9)
    for x, y, h in ((6, 94, 67), (24, 84, 41), (37, 85, 47), (53, 88, 31),
                    (230, 82, 28), (246, 86, 56), (255, 80, 60)):
        pine(c, x, y, h, 0, 9 if x < 128 else 8)
    for x, y in ((119, 19), (128, 23), (150, 30)):
        c.line(x-3, y-1, x, y, 16)
        c.line(x, y, x+3, y-2, 16)

def road(c):
    c.poly(9, (0, 87), (216, 78), (256, 97), (256, 144), (0, 144))
    for i in range(127):
        c.rect((i*47) % W, 91+(i*11)%53, 3+i%9, 1, (8, 10, 11)[i%3])
    for y in range(78, H):
        t = (y-76)/68
        x = round(119 + 130*(1-t)**3)
        r = round(6 + 140*t)
        strip = round(1+14*t)
        dash = int(9/(t+.23))
        c.rect(x-r-strip, y, 2*(r+strip)+1, 1, 7 if dash%2 else 29)
        c.rect(x-r, y, 2*r+1, 1, 3 if y < 88 else 2)
        for sign in (-1, 1):
            c.rect(x+sign*round(r*.96), y, max(1, round(4*t)), 1, 6)
            if dash%3 == 1 and sign == 1:
                c.rect(x+round(r*.41), y, max(1, round(4*t)), 1, 28)
            c.rect(x+sign*round(r*.81), y, max(1, round(4*t)), 1, 3)
        for i in range(4):
            c.rect(x+(i*77+y*169) % (r+3)-r//2, y, 1+round(t*i), 1, 3)
    for x in (64, 137):
        c.rect(x, 50, 5, 40, 0)
        c.rect(x+2, 50, 2, 38, 4)
        c.rect(x+4, 50, 1, 38, 6)
    for x in (10, 48, 85, 120, 152, 177, 198):
        y = 83 + round(37*(1-x/210)**1.6)
        c.rect(x, y-7, 4, 12, 1)
        c.rect(x+3, y-6, 1, 9, 6)
    for x in range(205):
        y = 81 + round(37*(1-x/210)**1.6)
        w = 2 + round((1-x/210)*6)
        c.rect(x, y-w, 1, w, 1)
        c.rect(x, y-w, 1, 1, 6)
        c.rect(x, y-w+1, 1, w//2, 4)
    for x, y in ((18, 108), (50, 101), (87, 92), (121, 86), (153, 82)):
        c.rect(x, y-3, 3, 2, 28)
    c.poly(8, (0, 122), (39, 110), (1, 137))
    c.poly(11, (0, 125), (22, 118), (0, 130))
    for x, y in ((47, 136), (201, 120), (216, 132), (30, 134)):
        c.line(x, y, x+(-9 if x < 100 else 13), y+6, 5)


def coupe(c):
    c.poly(0, (67, 130), (101, 120), (153, 121), (173, 132), (162, 136), (76, 138))
    for x in (76, 131):
        c.rect(x, 113, 15, 21, 0)
        c.rect(x+2, 126, 1, 6, 2)
        c.rect(x+11, 126, 1, 6, 2)
    c.poly(0, (76, 129), (73, 112), (82, 105), (92, 95), (123, 93),
           (134, 102), (146, 106), (151, 115), (150, 128), (135, 131), (84, 132))
    c.poly(24, (75, 114), (87, 104), (94, 96), (122, 94), (135, 105),
           (146, 108), (149, 116), (147, 127), (80, 129))
    c.poly(29, (74, 113), (86, 106), (133, 104), (146, 108), (148, 114), (85, 117))
    c.poly(27, (82, 108), (95, 96), (121, 95), (134, 105))
    c.poly(0, (86, 107), (95, 97), (121, 96), (132, 105))
    c.poly(9, (90, 105), (96, 98), (119, 97), (127, 104))
    c.poly(11, (99, 98), (116, 98), (111, 104), (94, 104))
    c.line(104, 98, 99, 104, 12)
    c.poly(6, (114, 106), (123, 105), (133, 114), (121, 116))
    c.poly(7, (120, 106), (123, 105), (133, 114), (128, 114))
    c.rect(75, 104, 7, 3, 24)
    c.rect(136, 101, 6, 3, 27)
    c.rect(79, 119, 65, 8, 16)
    c.rect(100, 121, 22, 6, 0)
    c.rect(105, 122, 12, 4, 21)
    c.rect(108, 123, 6, 1, 17)
    for x in (81, 128):
        c.rect(x, 115, 15, 5, 0)
        c.rect(x+1, 116, 13, 3, 29)
        for k in (2, 6, 10):
            c.rect(x+k, 116, 2, 2, 28)
        c.rect(x+3, 124, 9, 1, 5)
        c.rect(x+5, 128, 6, 2, 3)
        c.rect(x+6, 129, 4, 1, 0)
        c.rect(x+6, 109, 3, 5, 0)
    c.poly(0, (73, 107), (146, 105), (150, 109), (76, 112))
    c.line(74, 107, 145, 105, 26)
    c.rect(73, 106, 3, 7, 0)
    c.rect(146, 104, 3, 7, 0)
    c.rect(105, 115, 9, 2, 28)
    c.line(78, 122, 94, 121, 29)


def shot():
    canvas = Canvas()
    valley(canvas)
    road(canvas)
    key = plans(2)['close']
    for (x, y), _, _, dots, k in Pose('bend', 40).pixels():
        canvas.rows[y][x] = ink(key, dots[1]) if k == FILL else k
    coupe(canvas)
    for xy, k in hud().items():
        x, y = xy
        canvas.rows[y][x] = hud_pixel(xy, k, 0)
    return canvas

def png(c, scale):
    # Verify scanlines independently of the local zlib encoder.
    def block(tag, body):
        return pack('>I', len(body)) + tag + body + pack('>I', crc32(tag+body))

    header = pack('>IIBBBBB', c.w*scale, c.h*scale, 8, 3, 0, 0, 0)
    prefix = (b'\x89PNG\r\n\x1a\n' + block(b'IHDR', header) + block(b'PLTE', b''.join(SWATCHES)))
    rows = b''.join((b'\0' + b''.join(bytes([i])*scale for i in row))*scale for row in c.rows)
    return prefix, rows, block


def picture(name, canvas, scale, write=False):
    prefix, pixels, block = png(canvas, scale)
    end = block(b'IEND', b'')
    path = HERE / name
    if write:
        path.write_bytes(prefix + block(b'IDAT', zlib.compress(pixels, 9)) + end)
    contents = path.read_bytes()
    middle = contents[len(prefix)+8:-len(end)-4]
    decoder = zlib.decompressobj()
    if (contents != prefix + block(b'IDAT', middle) + end or
            decoder.decompress(middle) != pixels or not decoder.eof or decoder.unused_data):
        raise ValueError(name)


if __name__ == '__main__':
    import sys
    picture('bend.png', shot(), 4, sys.argv[1:] == ['--write'])
