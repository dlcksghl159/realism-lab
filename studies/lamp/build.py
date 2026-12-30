"""Regenerate the two lossless plates offline. Requires NumPy and Pillow."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from optics import (ANGLES, CASES, CX, CY, FIG, H, NEAR, R, STEP, SWEEP,
                    TITLES, TOP, W, Y, aim, cell, glint, normal, panel, shell, tint)

OUT = Path(__file__).resolve().parent
yy, xx = np.mgrid[:H, :W] + .5
rnd = np.random.default_rng(2103)


def rgb(k, color):
    return k[..., None]*np.asarray(color)


def clip(v):
    return np.clip(v, 0, 1)


def exp2(v):
    return np.exp(-v*v)


def chamber():
    """A fixed plate of nested arches behind the two hanging floats."""
    u = abs(xx-W/2)
    rad = np.hypot(u, np.maximum(214-yy, 0))
    texture = (np.sin(xx*.05)*np.cos(yy*.142+xx*.03)
               + .4*np.cos(.25*yy + np.cos(xx*.21)) + .3*np.sin(xx*1.19-yy*.41))
    fade = clip((yy+56)/300)*exp2((u/344)**2)
    depth = exp2((u/68)**2)*exp2((yy-242)/144)
    back = rgb(.20 + fade + .07*texture, (.003, .014, .021))
    back += rgb(depth, (.014, .22, .29))
    # An iron grille on the far side and a faint reflected plume of light.
    back *= (1-.62*((u % 18 < 2) & (rad < 68)))[..., None]
    for i, size in enumerate((68, 103, 140, 278, 344)):
        d = rad - size
        a = np.arctan2(xx-W/2, np.maximum(214-yy, 0))
        block = np.where(yy < 214, a*size, yy-214)
        p = np.mod(block, 39)
        seam = np.minimum(p, 39-p) < 1.1
        dark = (.009 + .003*texture + .006*fade)/(1+i*.22)
        arch = rgb(dark*(1-.57*seam), (.19, .70, 1.0))
        edge = exp2((d-2)/1.25) + .32*exp2((d-15)/.8)
        arch += rgb(edge*(.48-.24*seam)/(1+i), (.04, .27, .37))
        arch *= np.where((d > 6) & (d < 9), .44, 1.)[..., None]
        back = np.where(((d >= 0) & (d < 21))[..., None], arch, back)
    # Twin service pipes along the margins, rain running down the rock.
    for x, w in ((326, 8), (311, 2.6), (298, 2)):
        dist = (u-x)/w
        phase = ((yy+6) % 119)
        k = .09 + exp2((dist+.62)/.16) + .10*exp2((dist-.81)/.14)
        metal = rgb(k*(.18 + .32*(phase < 5)), (.092, .29, .36))
        back = np.where((abs(dist) < 1.)[..., None], metal, back)
    light = (np.sin(.18*xx - .065*yy + np.sin(yy*.03)*.4)*.45+.55)**3
    shafts = light*exp2((xx-W*.57-yy*.24)/162)*exp2((yy-102)/175)
    back += rgb(shafts, (.008, .027, .039))
    back += rgb(exp2((yy-332)/38)*exp2(u/214), (.016, .085, .095))
    vignette = 1 - .72*clip((u-243)/140) - .26*clip((68-yy)/68)
    back *= vignette[..., None]
    # Small points of light and hanging droplets.
    for _ in range(105):
        x, y = rnd.integers([6, 6], [W-6, 336])
        n = rnd.uniform(.4, 1.18)
        a, b = np.mgrid[-4:5, -4:5]
        c = (.54, .36, .12) if x % 3 == 1 else (.10, .46, .54)
        back[y-4:y+5, x-4:x+5] += rgb(np.exp(-(a*a+b*b)/(n*n))*.65, c)
    return back


def lathe(back, center, top):
    """An orthographic pass over the turned brass socket and split cable."""
    local = xx-center
    y = CY-yy if top else yy-CY
    # radius by height, including milled shoulders and turned grooves
    heights = (88, 89, 92, 94, 95, 97, 99, 104, 106, 108, 109,
               111, 115, 118, 119, 122, 123, 125, 129, 133, 134, 137)
    radii = (52, 55, 55, 51, 51, 47, 47, 42, 42, 44, 44,
             40, 33, 26, 25, 25, 19, 19, 19, 15, 16, 16)
    rad = np.interp(y, heights, radii)
    x = local/rad
    side = clip(1-x*x)**.5
    inside = (y >= 88) & (y <= 137) & (abs(x) < 1)
    d = np.gradient(rad, axis=0)*(1 if top else -1)
    reflect = .5 + .4*np.cos(np.arctan(d)*4)
    band = (exp2((x+.56)/.085)*.60 + exp2((x-.49)/.20)*.35
            + .23*side + 1.05*exp2((x+.31)/.018))
    gloss = exp2((x+.81)/.12) + .6*exp2((x-.87)/.064)
    machined = .86 + .14*np.sin(19*np.arcsin(np.clip(x, -1, 1)))
    edges = np.zeros_like(y)
    for h in (89, 93, 97, 106, 110, 119, 123, 134):
        edges += exp2((y-h)/.83)
    bronze = rgb((band*reflect + .63*edges)*machined, (.27, .142, .046))
    bronze += rgb(gloss*(.32+edges)*reflect, (.068, .39, .58))
    bronze += rgb(side, (.015, .009, .005))
    back[inside] = bronze[inside]
    # Bolts on the neck.
    for offset in (-34, -19, 0, 19, 34):
        X, V = (local-offset)/2.6, (y-101)/2.6
        disk = X*X+V*V
        s = clip(.12-X*.19+V*.31) + exp2((disk-.86)/.14)*.43
        bolt = rgb(s, (.41, .22, .086))
        bolt *= (1-.78*(abs(X-V*.4) < .32))[..., None]
        back[disk < 1.3] = bolt[disk < 1.3]
    if top:
        th = .21*yy
        for k in range(2):
            locus = 5*np.sin(th + k*np.pi)
            cord = (local-locus)/6
            shade = (.22+clip(np.cos(th+k*np.pi))*.65)
            strands = (.15 + .18*exp2((cord+.53)/.31)
                       + .79*exp2((cord-.62)/.19))
            detail = (.65+.33*np.sin(local*2+yy*.46))
            cable = rgb(strands*shade*detail, (.18, .34, .35))
            hit = (abs(cord) < 1) & (y > 137)
            back[hit] = cable[hit]
    else:
        dx, dy = local/14, (y-147)/14
        tube = (np.hypot(dx, dy) - .81)/.19
        ring = rgb(clip(1-tube*tube)*(.32+.23*dx+.18*dy), (.42, .22, .098))
        hit = (abs(tube) <= 1) & (y > 136)
        back[hit] = ring[hit]


def structure():
    field = chamber()
    extra = np.zeros((len(ANGLES), R*2, R*2))
    for y in range(-R, R):
        for x in range(-R, R):
            n = normal(x, y)
            if n[2] <= 0:
                continue
            for k, center in enumerate(CX):
                field[CY+y, center+x] = shell(*n, k == 0)
            if y >= -88 and y < 88:
                for j, angle in enumerate(ANGLES):
                    extra[j, y+R, x+R] = glint(*n, angle)
    for center in CX:
        lathe(field, center, True)
        lathe(field, center, False)
    return field, extra


def water(scene):
    rows = np.arange(352, H)
    x, v = xx[rows], (yy[rows]-352)
    wave = np.cos(v*.78 + np.sin(x*.018)*2.8)
    ripple = (np.sin(2.84*v + x*.043 + np.sin(x*.14+v*.33))
              + .52*np.sin(x*.085 + v*.77) + .51*np.sin(x*.023-v*1.48))
    depth = np.clip((352 - v*2.36 + wave*5 + ripple*(5+v*.22)).astype(int), 0, 351)
    horiz = np.clip((x + wave*3 + ripple*(2.5 + v*.19)).astype(int), 0, W-1)
    reflected = scene[depth, horiz]
    plane = reflected*(.44-.19*wave+.01*ripple)[..., None]
    shine = clip(.29 + ripple*.49 + wave*.37)**8
    plane += rgb(shine*(.16 + .62*exp2((x-W/2)/92)), (.08, .30, .37))
    plane += rgb(1-.65*v/64, (.002, .009, .012))
    scene[rows] = plane


def image(data):
    den = 1 + (data * Y).sum(axis=2)
    a = data / den[..., None]
    srgb = np.where(a <= .0031308, a*12.92, 1.055*clip(a)**(1/2.4)-.055)
    return Image.fromarray(np.uint8(clip(srgb)*255+.5))


def lettering(size, serif=False):
    fonts = (('georgia.ttf', 'DejaVuSerif.ttf', 'Times New Roman.ttf') if serif else
             ('segoeui.ttf', 'DejaVuSans.ttf', 'Arial.ttf'))
    for name in fonts:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def diagnostic(track):
    """Use the very same final pixels for the close crops and the graph."""
    from check import measure

    sheet = [track.crop((0, y, track.width, y+1)).tobytes() for y in range(track.height)]
    cut = (measure(sheet, 0, 2, 1, 0)[0] + measure(sheet, 3, 2, 1, 1)[0])/2
    board = Image.new('RGB', (1312, 362), '#0a151e')
    pen = ImageDraw.Draw(board)
    pale, cold, line = '#e7efeb', '#a8c8ce', '#324451'
    pen.text((642, 28), 'B   /   Lacquer at 1/8 scale', fill=pale, font=lettering(21), anchor='lm')
    pen.text((1270, 28), 'Mean red minus blue', fill=cold, font=lettering(17), anchor='rm')
    x, y = cell(1, 0, 8, 1)
    u, v = aim(ANGLES[0], 8)
    x, y = x+u, y+v
    crop = track.crop((x-8, y-8, x+9, y+9)).resize((272, 272), 0)
    def py(value):
        return round(322-1060*(value-.265))
    for value in (.30, .35, .40, .45, .50):
        pen.line((705, py(value), 1260, py(value)), fill=line)
        pen.text((690, py(value)), f'{value:.2f}', font=lettering(16), fill=cold, anchor='rm')
    for j, angle in enumerate(ANGLES):
        pen.text((720+130*j, 330), f'{angle:d}°', fill=cold, font=lettering(16), anchor='mm')
    for i in range(705, 1260, 14):
        pen.line((i, py(cut), i+7, py(cut)), fill=pale, width=2)
    pen.text((1238, py(cut)+17), f'Midpoint  {cut:.4f}', fill=pale, font=lettering(15), anchor='rm')
    for radius, dx, color in ((2, 24, '#ffc57a'), (1, 322, '#58e1d1')):
        board.paste(crop, (dx, 58))
        lo, hi = (8-radius)*16, (9+radius)*16-1
        pen.rectangle((dx+lo-2, 56+lo, dx+hi+2, 60+hi), outline=color, width=2)
        scores = [measure(sheet, 1, j, 8, 1, radius)[0] for j in range(5)]
        size = 2*radius+1
        pen.text((dx, 28), f'{size} × {size}   /   -52°', font=lettering(19), fill=color, anchor='lm')
        pen.text((dx+272, 28), f'{scores[0]:.4f}', font=lettering(22, True), fill=pale, anchor='rm')
        points = [(720+130*j, py(score)) for j, score in enumerate(scores)]
        pen.line(points, fill=color, width=3)
        for px, y in points:
            mark = pen.rectangle if radius == 2 else pen.ellipse
            mark((px-5, y-5, px+5, y+5), fill=color)
    board.save(OUT/'probe.png', compress_level=9)


def plates():
    field, extra = structure()
    full = Image.new('RGB', FIG, '#0a151e')
    track = Image.new('RGB', SWEEP, '#0a151e')
    cards, lines = ImageDraw.Draw(full), ImageDraw.Draw(track)
    pale, cold, warm = '#e7efeb', '#90c8c9', '#ffc57a'
    descriptions = ('A warm reflection crosses the left float.',
                    'The right float picks up the same tint.',
                    'No moving window on either float.',
                    'Matches B in added luminance. The new reflection is neutral.')
    for j, angle in enumerate(ANGLES):
        lines.text((170 + STEP*j + 146, 33), f'{angle:+d}°' if angle else '0°',
                   fill=pale, font=lettering(23, True), anchor='mm')
    for i, case in enumerate(CASES):
        x, y = panel(i)
        letter = 'ABCD'[i]
        cards.text((x+2, y+443), letter, font=lettering(21), fill=warm, anchor='lm')
        cards.text((x+36, y+442), TITLES[i], font=lettering(25, True), fill=pale, anchor='lm')
        cards.text((x+36, y+469), descriptions[i], font=lettering(16), fill=cold, anchor='lm')
        for start in (100+i*83, 456+i*123):
            lines.text((18, start-9), letter, fill=warm, font=lettering(20), anchor='lm')
            lines.text((18, start+12), TITLES[i], fill=pale, font=lettering(15), anchor='lm')
        for j in range(len(ANGLES)):
            scene = field.copy()
            for k, center in enumerate(CX):
                view = scene[CY-R:CY+R, center-R:center+R]
                view += rgb(extra[j], tint(case[k]))
                strip = view[R+TOP:R+TOP+NEAR[1], R-NEAR[0]//2:R+NEAR[0]//2]
                x0, y0 = cell(i, j, 1, k)
                track.paste(image(strip), (x0-NEAR[0]//2, y0+TOP))
            water(scene)
            # Water is reflected after the window is added. No feedback to either sphere.
            for s in (4, 8):
                far = scene.reshape(H//s, s, W//s, s, 3).mean(axis=(1, 3))
                x0, y0 = cell(i, j, s, 0)
                track.paste(image(far), (x0-CX[0]//s, y0-CY//s))
            if j == 2:
                full.paste(image(scene), panel(i))
    for y, text in ((33, 'NEAR  /  1x'), (394, 'FAR  /  1:4 + 1:8')):
        lines.text((18, y), text, fill=cold, font=lettering(16), anchor='lm')
    lines.line((170, 393, SWEEP[0]-11, 393), fill='#34464c')
    full.save(OUT/'floats.png', compress_level=9)
    track.save(OUT/'sweep.png', compress_level=9)
    diagnostic(track)


if __name__ == '__main__':
    plates()
