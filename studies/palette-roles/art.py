"""Original pixel art for Snowline. MIT code, CC BY 4.0 illustrations."""

from indexed import Image


def ink(value):
    return bytes.fromhex(value + ("ff" if len(value) == 6 else ""))


def paints(values):
    return tuple(ink(s) for s in values.split())


# Slots 14 and 15 are visually equal. Slots 0 and 1 share RGB but differ in alpha.
CAR = paints("""
19193200 191932 383153 556488 8c9fc1 fff4df c8ddea 7b233d
b82c43 ee5844 ff9461 ffc86d 904652 f8dba1 ffdf38 ffdf38
""")
WORLD = paints("""
172144 24345b 374874 566293 7e85ae a9bbd1 eaf0e9 fff2d7
302854 574680 896392 b47896 d88988 f4a082 f7bf8b ffdfa0
5b719a 364970 213458 182847 1d1d39 39233e 613c50 b36356
ff8557 fcbb60 a95049 fdd9c7 43476d 765777 c8a2ab 151c39
""")


class Canvas:
    def __init__(self, w, h, colors, base=0):
        self.w, self.h = w, h
        self.colors = colors
        self.rows = [bytearray([base])*w for _ in range(h)]

    def image(self):
        return Image(self.w, self.h, self.colors, b"".join(self.rows))

    def put(self, x, y, color):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.rows[y][x] = color

    def bar(self, x1, y1, x2, y2, color):
        """Inclusive endpoints throughout the artwork."""
        start, stop = max(0, x1), min(self.w, x2+1)
        if start >= stop:
            return
        strip = bytes([color]) * (stop-start)
        for y in range(max(y1, 0), min(y2+1, self.h)):
            self.rows[y][start:stop] = strip

    def line(self, x1, y1, x2, y2, color):
        n = max(abs(x1-x2), abs(y1-y2), 1)
        for t in range(n+1):
            self.put(x1+((x2-x1)*t+n//2)//n, y1+((y2-y1)*t+n//2)//n, color)

    def oval(self, x, y, w, h, color):
        for row in range(-h, h+1):
            dx = 0
            while dx < w and (dx+1)**2 * h*h + row*row * w*w <= w*w*h*h:
                dx += 1
            self.bar(x-dx, y+row, x+dx, y+row, color)

    def poly(self, color, *points):
        """Fill at pixel centers, then include the edges."""
        pairs = list(zip(points, points[1:] + points[:1]))
        for y in range(min(p[1] for p in points), max(p[1] for p in points)+1):
            cuts = []
            for (x1, y1), (x2, y2) in pairs:
                if min(y1, y2) <= y < max(y1, y2):
                    cuts.append(x1 + (x2-x1)*(y-y1)/(y2-y1))
            cuts.sort()
            for a, b in zip(cuts[::2], cuts[1::2]):
                self.bar(round(a), y, round(b), y, color)
        for p, q in pairs:
            self.line(*p, *q, color)

    def paste(self, sprite, x, y, scale=1):
        """Palette lookup before nearest-neighbor enlargement."""
        lookup = {rgba: n for n, rgba in enumerate(self.colors)}
        for i, slot in enumerate(sprite.slots):
            rgba = sprite.colors[slot]
            if not rgba[3]:
                continue
            if rgba[3] != 255:
                raise ValueError("Artwork uses opaque ink or a clear cutout.")
            dx, dy = x+(i % sprite.width)*scale, y+(i // sprite.width)*scale
            self.bar(dx, dy, dx+scale-1, dy+scale-1, lookup[rgba])


def tram(east=True):
    b = Canvas(113, 77, CAR)
    r, p, l = b.bar, b.put, b.line
    # Suspension, bogies and snow guards.
    r(11, 60, 101, 68, 1)
    for x in (17, 35, 77, 95):
        for rad, c in ((7, 1), (5, 3), (4, 2), (2, 1), (1, 4)):
            b.oval(x, 68, rad, rad, c)
    for x in (7, 67):
        r(x, 67, x+38, 70, 1)
        r(x+2, 67, x+36, 67, 3)
        r(x+13, 66, x+25, 71, 1)
        r(x+14, 68, x+24, 69, 2)
        for off in (2, 10, 28, 36):
            p(x+off, 69, 4)
    for x in (0, 105):
        r(x, 60, x+7, 63, 1)
        r(x, 60, x+6, 60, 3)
        r(x+1, 61, x+2, 61, 4)
    # Roof, snow and vents.
    r(6, 21, 106, 64, 1)
    r(3, 26, 109, 59, 1)
    r(2, 27, 110, 56, 1)
    r(4, 17, 108, 22, 1)
    r(8, 15, 104, 18, 1)
    r(11, 14, 101, 19, 1)
    r(5, 18, 107, 19, 3)
    r(8, 16, 104, 17, 4)
    r(11, 15, 101, 16, 6)
    for x in (16, 82):
        r(x, 11, x+14, 15, 1)
        r(x+1, 12, x+13, 13, 3)
        r(x+3, 11, x+12, 11, 5)
        for u in range(3, 13, 3):
            r(x+u, 13, x+u, 15, 1)
    for x, w, top in ((7, 17, 16), (13, 14, 15), (26, 8, 16),
                      (64, 27, 15), (73, 6, 14), (87, 15, 16), (101, 4, 17)):
        r(x, top, x+w, top+1, 5)
    for x in (9, 11, 19, 20, 76, 87, 99, 104):
        r(x, 17, x, 18+(x%2), 6)
    # Contact shoe and pantograph.
    for y, c in ((1, 3), (0, 1)):
        l(51, 2+y, 39, 8+y, c)
        l(39, 8+y, 62, 14+y, c)
        l(61, 2+y, 72, 8+y, c)
        l(72, 8+y, 50, 14+y, c)
    r(43, 13, 68, 15, 1)
    r(48, 13, 64, 13, 4)
    r(46, 1, 65, 2, 1)
    r(49, 0, 62, 0, 1)
    p(39, 8, 6)
    p(72, 8, 6)
    # Upper coach and sill.
    r(4, 23, 108, 58, 7)
    r(5, 24, 107, 44, 10)
    r(7, 25, 105, 43, 13)
    r(5, 42, 107, 43, 11)
    r(4, 44, 108, 44, 1)
    for x, w in ((7, 10), (20, 10), (33, 10), (69, 10), (82, 10), (95, 10)):
        r(x, 27, x+w, 41, 1)
        r(x+1, 28, x+w-1, 40, 12)
        r(x+1, 29, x+w-1, 37, 10)
        r(x+1, 30, x+w-1, 36, 11)
        r(x+1, 31, x+w-1, 35, 13)
        r(x+2, 29, x+4, 30, 5)
        l(x+8, 30, x+5, 34, 11)
        r(x+1, 28, x+w-1, 28, 7)
        if x in (20, 82):
            r(x+3, 36, x+6, 40, 12)
            r(x+6, 37, x+7, 40, 12)
        r(x, 40, x+w, 41, 2)
        r(x+1, 40, x+w-2, 40, 3)
    # Painted side panels.
    r(3, 45, 109, 56, 8)
    r(5, 45, 107, 60, 9)
    r(7, 48, 105, 60, 8)
    r(5, 59, 107, 62, 7)
    r(6, 60, 106, 60, 10)
    r(7, 61, 105, 61, 9)
    r(8, 63, 104, 63, 2)
    for x in (22, 70):
        r(x, 49, x+20, 57, 7)
        r(x+1, 49, x+19, 55, 8)
        r(x+1, 56, x+19, 56, 9)
        for offset in (0, 19):
            p(x+offset, 48, 10)
        # A mountain painted on each flank.
        l(x+2, 54, x+7, 50, 13)
        l(x+7, 50, x+11, 54, 13)
        l(x+10, 52, x+14, 49, 13)
        l(x+14, 49, x+18, 54, 13)
        r(x+13, 51, x+15, 51, 13)
        r(x+6, 52, x+8, 52, 13)
    # Folding doors and a small blue route crest.
    r(45, 24, 67, 64, 1)
    r(46, 25, 66, 63, 7)
    for x in (47, 57):
        r(x, 26, x+8, 60, 8)
        r(x, 26, x+8, 45, 9)
        r(x, 28, x+8, 43, 1)
        r(x+1, 29, x+7, 42, 2)
        r(x+1, 31, x+7, 40, 3)
        l(x+6, 31, x+1, 36, 4)
        l(x+7, 33, x+1, 39, 4)
        r(x+2, 48, x+6, 58, 7)
        r(x+3, 49, x+5, 57, 8)
    for x in (53, 59):
        r(x, 46, x, 51, 13)
    for y in (63, 66, 69):
        r(44, y, 68, y+1, 1)
        r(46, y, 66, y, 4)
    r(49, 19, 63, 26, 1)
    r(50, 20, 62, 25, 3)
    r(51, 20, 61, 24, 2)
    l(54, 20, 58, 24, 5)
    l(54, 24, 58, 20, 5)
    r(56, 19, 56, 25, 5)
    r(53, 22, 59, 22, 5)
    # Lamp bezels. The two lenses retain their three fixed glints.
    for x, slot in ((12, 15 if east else 14), (100, 14 if east else 15)):
        b.oval(x, 53, 7, 7, 7)
        b.oval(x, 52, 7, 7, 1)
        b.oval(x, 52, 6, 6, 10)
        b.oval(x, 52, 5, 5, 12)
        for dy, half in enumerate((1, 2, 3, 4, 4, 4, 3, 2, 1), -4):
            r(x-half, 52+dy, x+half, 52+dy, slot)
        r(x-2, 51, x-1, 51, 5)
        p(x-1, 50, 5)
    return b.image()


def valley():
    b = Canvas(192, 112, WORLD)
    r, p, l, poly = b.bar, b.put, b.line, b.poly
    # The sunset is stepped deliberately. Broken strokes keep clouds separate.
    for y, color in ((0, 8), (3, 9), (11, 10), (20, 11), (27, 12),
                     (33, 13), (40, 14), (51, 15)):
        r(0, y, 191, 111, color)
    for x, y, w, c in ((3, 7, 15, 9), (12, 9, 9, 9), (24, 13, 24, 10),
                       (63, 15, 17, 11), (124, 8, 18, 9), (129, 10, 10, 9),
                       (144, 31, 38, 13), (120, 34, 17, 14), (84, 33, 23, 13)):
        r(x, y, x+w, y+1, c)
        r(x+5, y+2, x+w+9, y+2, c)
    b.oval(155, 26, 13, 13, 15)
    b.oval(155, 26, 11, 11, 7)
    for x, y, width in ((129, 30, 19), (139, 34, 27), (164, 23, 17), (79, 18, 26)):
        r(x, y, x+width, y, 14)
        r(x+4, y-1, x+width-5, y-1, 14)
    for i in range(25):
        p((i*43+22)%192, (i*7+2)%20, (6, 4, 27, 11)[i%4])
    for x, y in ((50, 5), (130, 14), (103, 8), (11, 14), (178, 7)):
        r(x-1, y, x+1, y, 30)
        r(x, y-1, x, y+1, 6)
        p(x, y, 7)
    # Two ridges with warm and shaded faces.
    poly(29, (0, 44), (13, 26), (37, 41), (57, 25), (71, 33), (80, 24),
         (89, 34), (110, 18), (142, 45), (162, 35), (177, 49), (191, 37),
         (191, 94), (0, 94))
    poly(30, (110, 18), (102, 32), (110, 27), (117, 35), (117, 29), (129, 34))
    poly(27, (110, 18), (103, 24), (109, 22), (119, 27))
    poly(3, (0, 35), (8, 31), (17, 34), (35, 10), (50, 30), (55, 27),
         (70, 47), (94, 54), (128, 37), (143, 43), (159, 26), (166, 32),
         (178, 18), (191, 30), (191, 90), (0, 90))
    poly(4, (0, 35), (8, 31), (21, 38), (12, 37), (3, 42))
    poly(2, (35, 10), (29, 31), (17, 44), (25, 40), (14, 57), (49, 34))
    poly(30, (35, 10), (41, 18), (47, 26), (55, 35), (41, 28), (36, 22), (35, 33))
    poly(5, (35, 10), (19, 31), (28, 24), (28, 29), (34, 20), (36, 24), (36, 18), (43, 20))
    poly(7, (35, 10), (31, 18), (34, 16), (38, 21), (38, 17), (42, 19))
    poly(5, (49, 31), (55, 27), (63, 36), (53, 32))
    poly(4, (178, 18), (184, 40), (175, 33), (159, 45), (164, 36))
    poly(5, (178, 18), (166, 34), (171, 28), (171, 31), (177, 24), (184, 29), (181, 23), (191, 31))
    poly(27, (178, 18), (172, 26), (177, 23), (180, 24))
    poly(27, (159, 26), (150, 36), (157, 32), (159, 33), (161, 29), (165, 32))
    poly(2, (0, 44), (16, 53), (38, 39), (62, 52), (126, 48), (162, 54),
         (178, 41), (191, 43), (191, 94), (0, 94))
    poly(16, (0, 64), (53, 70), (104, 54), (161, 61), (191, 50), (191, 94), (0, 94))
    # Snow on different sides of each conifer.
    def pine(x, y, h, color, frost):
        r(x-1, y-h, x, y, color)
        for a in range(3, 9):
            top = y-h+(a-3)*h//10
            low = y-h+a*h//10
            radius = max(1, a*h//37)
            poly(color, (x, top-2), (x-radius, low), (x, low-2), (x+radius, low))
            for i in range(radius//2+1):
                p(x-radius+i, low-i, frost)
                if (a+i)%2 == 0:
                    p(x-radius+i+1, low-i, frost)
            if a%2:
                p(x+radius-1, low-2, frost)
                p(x+radius-2, low-3, frost)
    for i in range(26):
        pine(8*i, 72+i%3, 12+(i*7)%19, 17, 4)
    for x,y in ((20, 72), (37, 75), (154, 70), (176, 64), (186, 70)):
        r(x-5, y-6, x+5, y+2, 21)
        r(x+2, y-11, x+3, y-7, 20)
        poly(4, (x-7, y-6), (x, y-11), (x+7, y-6))
        poly(5, (x-7, y-6), (x, y-11), (x-2, y-7))
        for a in (-4, 0, 3):
            r(x+a, y-4, x+a+1, y-3, 25)
    poly(2, (0, 74), (53, 67), (108, 80), (191, 71), (191, 111), (0, 111))
    for tree in ((3, 81, 51), (10, 86, 34), (28, 84, 22), (46, 77, 35),
                 (164, 84, 31), (188, 86, 49), (181, 88, 35)):
        pine(*tree, 18, 4)
    for tree in ((-1, 102, 45), (16, 99, 33), (33, 99, 19), (43, 99, 41),
                 (156, 98, 35), (168, 95, 23), (193, 103, 65), (181, 102, 28)):
        pine(*tree, 31, 16)
    # Overhead line meets the shoe at y = 22. Rails meet the bogies at 97.
    for x in (22, 169):
        r(x-1, 27, x+1, 95, 20)
        r(x-1, 31, x-1, 81, 29)
        r(x-2, 18, x+2, 29, 20)
        r(x-5, 17, x+5, 18, 20)
        r(x-4, 16, x+3, 16, 6)
        l(x, 23, x+9, 30, 20)
        r(x-9, 30, x+9, 30, 20)
        r(x-3, 34, x+3, 35, 20)
    for a, c in ((0, 8), (4, 28)):
        l(0, 16+a, 22, 13+a, c)
        l(22, 13+a, 50, 16+a, c)
        l(50, 16+a, 80, 18+a, c)
        l(80, 18+a, 109, 18+a, c)
        l(109, 18+a, 140, 16+a, c)
        l(140, 16+a, 169, 13+a, c)
        l(169, 13+a, 191, 16+a, c)
    r(0, 97, 191, 111, 20)
    r(0, 97, 191, 97, 5)
    r(0, 99, 191, 99, 16)
    r(0, 101, 191, 102, 3)
    for x in range(0, 192, 12):
        r(x, 99, x+4, 100, 20)
        r(x+1, 99, x+2, 99, 4)
        r(x+3, 103, x+5, 109, 19)
        r(x+2, 104, x+6, 104, 17)
    for i in range(38):
        x = i*31%192
        y = 108+(i*5)%7
        r(x, y, x+10, 111, 2)
        r(x+2, y-1, x+6, y, 4)
        if i%3 == 2:
            r(x+3, y-1, x+7, y-1, 6)
    for i in range(60):
        p((i*83+7)%192, (i*19+3)%81+12, (6,4,5,30)[i%4])
    return b.image()


def scene(sprite):
    bg = valley()
    palette = tuple(dict.fromkeys(bg.colors + sprite.colors))
    b = Canvas(192, 112, palette)
    b.paste(bg, 0, 0)
    b.paste(sprite, 39, 22)
    return b.image()
