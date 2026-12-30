"""Render a small specimen sheet from decoded PNGs. Original 5 by 7 lettering."""

from art import Canvas, ink, scene
from handoff import MINT, apply

# One five-bit row per byte, read from the top.
LETTERS = {
    "A":"0e11111f111111", "B":"1e11111e11111e", "C":"0f10101010100f",
    "D":"1e11111111111e", "E":"1f10101e10101f", "F":"1f10101e101010",
    "G":"0f10101711110f", "H":"1111111f111111", "I":"0e04040404040e",
    "J":"0702020202120c", "K":"11121418141211", "L":"1010101010101f",
    "M":"111b1515111111", "N":"11191515131111", "O":"0e11111111110e",
    "P":"1e11111e101010", "Q":"0e11111115120d", "R":"1e11111e141211",
    "S":"0f10100e01011e", "T":"1f040404040404", "U":"1111111111110e",
    "V":"11111111110a04", "W":"1111111515150a", "X":"11110a040a1111",
    "Y":"11110a04040404", "Z":"1f01020408101f", " ":"00000000000000",
    "5":"1f101e0101110e", "4":"02060a121f0202", "<":"0004081f080400",
}


def ticket(files, cases):
    frames = [scene(apply(files, cases[name]["west"], edit))
              for edit in ("none", "lead") for name in ("original", "shared")]
    inks = [ink("161830"), ink("fff4df"), MINT, ink("ff9461"), ink("93a5c7"), ink("48547d")]
    colors = tuple(dict.fromkeys(inks + [c for image in frames for c in image.colors if c[3]]))
    b = Canvas(1248, 956, colors)

    def text(x, y, label, scale, color):
        for ch in label:
            for j, bits in enumerate(bytes.fromhex(LETTERS[ch])):
                for i in range(5):
                    if bits & (16 >> i):
                        a, h = x+i*scale, y+j*scale
                        b.bar(a, h, a+scale-1, h+scale-1, color)
            x += scale * 6

    text(32, 28, "SNOWLINE", 6, 1)
    text(678, 35, "< WESTBOUND", 5, 2)
    text(32, 99, "ORIGINAL", 3, 4)
    text(640, 99, "REUSED EASTBOUND FRAME", 3, 4)
    for i, image in enumerate(frames):
        x, y = (32, 640)[i%2], (137, 544)[i//2]
        b.bar(x-3, y-3, x+578, y+338, 5)
        b.paste(image, x, y, scale=3)
    text(32, 496, "CHANGE ONLY THE LEADING LAMP", 4, 1)
    b.bar(734, 506, 1215, 508, 5)
    text(32, 906, "54 PIXELS ON THE LEFT", 3, 2)
    text(640, 906, "54 PIXELS ON THE RIGHT", 3, 3)
    return b.image()
