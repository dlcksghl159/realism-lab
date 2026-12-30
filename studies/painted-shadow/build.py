"""Rebuild the three original plates with NumPy and Pillow."""
from pathlib import Path
import struct
import zlib

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from ink import Drawing, H, SS, W, courier
from light import (DIFFUSE, EDGE, FROZEN, KEYS, PAINT, PAIR, PIGMENTS, WALK, X,
                   close_pos, coverage, edge_cell, encode, linear, masks, mix,
                   pair_pos, phase, swatches, walk_pos)

OUT = Path(__file__).resolve().parent
PAPER, DARK, GRAY, PURPLE = '#fff7e2', '#17283a', '#475b67', '#883cc7'
# Sky, sunlight, rooftops, walls, water, distant details and tram hardware.
DAY = ('ffdc9b', 'fff9d6', 'e4a282', 'c98471', '8d5861', 'ffc184', 'd66a51',
       '627b7c', 'f8ba70', '4c666c', '284856', '71464d', 'fff1bf', '234052')
DUSK = ('99ceca', 'fff0b2', '78abae', '668496', '46607a', 'efac78', 'c86f62',
        '3f6c7a', '7ba6a9', '375c6f', '203d54', '714451', 'ffe0a3', '183447')


def city():
    """Flat color layers of the waterfront seen from the moving tram."""
    page = Drawing()
    p, e, l = page.shape, page.oval, page.line
    e(1, 501, 103, 62)
    for x, y, w in ((13, 43, 102), (58, 55, 82), (448, 85, 67), (493, 94, 109),
                    (19, 113, 106), (390, 158, 174)):
        p(12, (x, y), (x+w*.76, y-2), (x+w, y), (x+w*.45, y+3))
    p(2, (0, 144), (94, 101, 176, 131), (264, 107), (372, 151), (486, 129),
      (505, 135), (601, 113), (601, 273), (0, 273))
    for j in range(24):
        x, y = j*27 - 5, 141 + (j*31 % 41)
        p(3, (x, 250), (x, y), (x+27, y-3), (x+27, 250))
        for row in range(5):
            l(2, 2, (x+4, y+7+row*8), (x+21, y+7+row*8))
        if j % 3 == 0:
            l(3, 1.6, (x+3, y), (x+3, y-25))
            l(3, 1.2, (x-1, y-18), (x+7, y-18))
    # Ferry clock.
    p(4, (92, 233), (92, 112), (106, 79), (121, 110), (121, 225))
    p(5, (96, 199), (96, 113), (114, 113), (114, 202))
    l(4, 2, (106, 90), (106, 67))
    e(4, 105, 126, 7)
    e(12, 105, 126, 5)
    l(4, 1.2, (105, 122), (105, 126), (108, 128))
    # Copper roofs, columns and clockwork shutters.
    for j in range(12):
        x, y = 54*j-12, 195 + ((j*11)%25)
        p(5 if j % 3 else 8, (x, 265), (x, y), (x+42, y-9),
          (x+54, y-2), (x+54, 265))
        p(4, (x+35, y-9), (x+54, y-2), (x+54, 265), (x+35, 265))
        p(6, (x-4, y), (x+15, y-18), (x+41, y-16), (x+57, y), (x+37, y-4))
        for k in range(3):
            for row in range(3):
                a, b = x+6+k*9, y+5+row*14
                l(4, 4, (a, b), (a, b+8))
                if (j+k+row) % 4 == 0:
                    l(12, 2, (a, b), (a, b+6))
    p(7, (0, 249), (600, 249), (600, 391), (0, 391))
    for j in range(96):
        x = (j*93)%598
        y = 253+(j*21)%81
        l(8 if j % 5 else 12, 1+(j%4)/2, (x, y), (x+j%29+12, y))
    # Truss bridge over the channel.
    for middle in (42, 158, 274, 390, 506, 622):
        p(9, (middle-60, 227), (middle+61, 227), (middle+62, 302),
          (middle+46, 302), (middle+44, 224, middle-44, 224, middle-46, 302),
          (middle-60, 302))
        l(4, 3, (middle-48, 279), (middle, 190, middle+48, 279))
    for y, ink, weight in ((215, 9, 2), (225, 10, 7), (230, 5, 1)):
        l(ink, weight, (0, y), (600, y))
    for x in range(0, W, 13):
        l(10, 2, (x, 215), (x, 223))
    # Birds and sagging catenary.
    for x, y, size in ((137, 82, 7), (157, 70, 5), (482, 69, 6), (520, 49, 9),
                       (506, 54, 5)):
        p(10, (x-size, y-3), (x-1, y-3, x, y+1), (x+1, y-3, x+size, y-4),
          (x+3, y-1, x, y+4))
    l(10, 2, (0, 7), (140, 49, 363, 3), (499, 49, 600, 19))
    l(10, 1, (0, 1), (117, 28, 351, 0), (469, 32, 600, 9))
    for x in (43, 532, 550):
        l(10, 1, (x, 11), (x, 26))
    p(10, (0, 329), (600, 329), (600, 390), (0, 390))
    l(9, 4, (0, 341), (600, 341))
    l(5, 2, (0, 333), (600, 333))
    l(10, 8, (0, 305), (600, 305))
    for x in (27, 554):
        l(13, 24, (x, 0), (x, H))
        l(9, 7, (x+5, 0), (x+5, H))
        l(12, 1, (x+10, 0), (x+10, H))
        for y in (31, 105, 232, 360):
            l(10, 13, (x-17, y), (x+17, y))
            e(7, x+4, y, 3)
    p(10, (490, 307), (499, 277), (522, 277), (534, 307))
    e(13, 510, 301, 15)
    e(12, 510, 301, 10)
    return page.pixels


def frame(source, t, model, scale):
    scene = np.zeros((64, 4, 3))
    for ink in range(1, len(PIGMENTS)):
        scene[ink] = swatches(t, model, ink)
        if ink != 1:
            scene[ink, 1::2] = scene[ink, ::2]
    for i, (day, night) in enumerate(zip(DAY, DUSK)):
        p = phase(t)
        scene[32+i] = [(1-p)*a+p*b for a, b in zip(linear(day), linear(night))]
    index = np.array([a+2*b for a, b in (masks(x, t) for x in range(W*SS))])
    block = SS*scale
    # Sum only in linear light. Keep the large sample grid out of the deliverables.
    out = np.zeros((H//scale, W//scale, 3))
    for y in range(0, H*SS, 60):
        rgb = scene[source[y:y+60], index]
        out[y//block:(y+60)//block] = rgb.reshape(60//block, block, W//scale, block, 3).mean((1, 3))
    image = np.where(out <= .0031308, out*12.92, 1.055*out**(1/2.4)-.055)
    return Image.fromarray(np.uint8(image*255+.5))


def save(board, name):
    """Single RGB8 IDAT chunk, unfiltered for direct inspection with the stdlib."""
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag+data))
    hdr = struct.pack('>IIBBBBB', *board.size, 8, 2, 0, 0, 0)
    raw = board.tobytes()
    n = board.width*3
    scan = b''.join(b'\0' + raw[i:i+n] for i in range(0, len(raw), n))
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', hdr) + chunk(b'IDAT', zlib.compress(scan, 9))
    (OUT/name).write_bytes(data + chunk(b'IEND', b''))


def text(board, x, y, label, size=18, bold=False, color=DARK, anchor='lm'):
    faces = ('segoeuib.ttf', 'DejaVuSans-Bold.ttf', 'Arial Bold.ttf') if bold else (
        'segoeui.ttf', 'DejaVuSans.ttf', 'Arial.ttf')
    for face in faces:
        try:
            font = ImageFont.truetype(face, size)
            break
        except OSError:
            continue
    else:
        font = ImageFont.load_default()
    ImageDraw.Draw(board).text((x, y), label, fill=color, font=font, anchor=anchor)


def edge_test(walk):
    """Two edges have the same filtered masks, but their overlap differs."""
    page = Image.new('RGB', EDGE, PAPER)
    pen = ImageDraw.Draw(page)
    for j, (t, column) in enumerate(((0, 1), (36, 3))):
        x0, y0 = close_pos(j, 0)
        text(page, x0, 28, ('Edges touch   /   t = 0', 'Edges align   /   t = 36')[j], 23, True)
        # Tiny diagrams show the two halves of a single output pixel.
        for u, label in enumerate(('Fold', 'Post')):
            dx = x0 + 155*u
            text(page, dx, 66, label, 17, True, color=GRAY)
            for part in (0, 1):
                x = dx + 55 + part*30
                hit = (part == 0) if u == 0 or j == 1 else (part == 1)
                pen.rectangle((x, 55, x+30, 78), outline=DARK, width=1,
                              fill=(GRAY if u == 0 else '#dd764b') if hit else PAPER)
        text(page, x0+347, 66, 'Each covers half a pixel', 17, color=GRAY)
        sx, sy = walk_pos(PAINT, column)
        xx, yy = edge_cell(3)
        for k in (0, 1):
            x, y = close_pos(j, k)
            for n in range(-5, 6):
                a, b, q = coverage(xx+n, t, 3)
                # The lower strip comes from the full image, with subpixels already resolved.
                v = (walk.getpixel((sx+xx+n, sy+yy)) if k else
                     tuple(encode(mix(t, a, b, a*b))))
                dx = x+28*(n+5)
                pen.rectangle((dx, y, dx+27, y+91), fill=v)
                if n == 0:
                    code = '#'+bytes(v).hex().upper()
                    weight = q if k else a*b
            dx = x+154
            pen.polygon([(dx-6, y-8), (dx+6, y-8), (dx, y-1)], fill=DARK)
            pen.polygon([(dx-6, y+99), (dx+6, y+99), (dx, y+92)], fill=DARK)
            text(page, x+346, y+10, ('Multiply averages', 'Average overlap')[k], 20, True)
            text(page, x+346, y+45, f'{weight:.0%} violet', 23, True, color=PURPLE)
            text(page, x+346, y+78, code, 16, color=GRAY)
    text(page, 35, 383, 'One row of the parcel at 1/3 scale. Triangles mark the center pixel.',
         19, color=GRAY)
    save(page, 'edges.png')


def plates():
    actor = np.array(courier())
    data = np.where(actor > 0, actor, np.array(city()) + 32)
    pair = Image.new('RGB', PAIR, PAPER)
    for i, model in enumerate((DIFFUSE, PAINT)):
        x, y = pair_pos(i)
        pair.paste(frame(data, 36, model, 1), (x, y))
        text(pair, x, 28, ('A    Two lights and ambient', 'B    Violet in the overlap')[i], 24, True)
        for j, color in enumerate(swatches(36, model)):
            dx = x + 150*j
            rgb = tuple(encode(color))
            ImageDraw.Draw(pair).rectangle((dx, 469, dx+30, 510), fill=rgb)
            text(pair, dx+42, 477, ('Clear', 'Fold', 'Post', 'Both')[j], 16, True)
            text(pair, dx+42, 499, '#'+bytes(rgb).hex().upper(), 15, color=GRAY)
    save(pair, 'crossing.png')
    walk = Image.new('RGB', WALK, PAPER)
    for j, t in enumerate(KEYS):
        x, y = walk_pos(0, j)
        text(walk, x+100, 27, f't = {t}', 18, True, anchor='mm')
        for i in (FROZEN, DIFFUSE, PAINT):
            x, y = walk_pos(i, j)
            walk.paste(frame(data, t, i, 3), (x, y))
            if j == 0:
                text(walk, 17, y+53, ('Held', 'Two', 'Painted')[i], 19, True)
                text(walk, 17, y+78, ('palette', 'lights', 'overlap')[i], 18, color=GRAY)
    save(walk, 'ride.png')
    edge_test(walk)


if __name__ == '__main__':
    plates()
