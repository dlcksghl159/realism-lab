"""Low tide. Original drawing under CC BY 4.0, code under MIT."""

from functools import lru_cache


PAINT = {
    "n": "15203b", "v": "393456", "d": "234665", "m": "2f7084",
    "a": "50acb0", "w": "9ce3d4", "i": "f9f6db", "g": "ffce68",
    "o": "f7824a", "r": "de4841", "u": "892e41", "b": "625578",
    "l": "987495", "p": "e29387", "h": "ffb281", "t": "ffd598",
    "s": "fff7bd", "e": "ffe384", "k": "e58436", "j": "cbe2dc",
}

# Three special inks e, k and j mark the ledge, front sole and fasteners.
WIDTH, HEIGHT, SIDE = 80, 56, 20
LEFT, TOP = 10, 28
PAD_X, PAD_Y = 6, 2


def fill(rows, x, y, width, height, ink):
    for line in rows[y:y + height]:
        line[x:x + width] = [ink] * width


def stamp(rows, x, y, sprite):
    for dy, line in enumerate(sprite):
        for dx, ink in enumerate(line):
            if ink != ".":
                rows[y + dy][x + dx] = ink


STAR = (
    "......nn......",
    ".....nggn.....",
    ".....nign.....",
    "....niiggn....",
    "nnnniiggggnnnn",
    "ngiiigggggggon",
    ".nogggiggggon.",
    "..noggggggon..",
    "...nggggggn...",
    "..ngggggggon..",
    "..ngggnnggon..",
    ".ngoon..nooon.",
    ".nnnn....nnnn.",
)

FISH = (
    ".......nnn.....",
    "......nwwan....",
    ".....nwwaannn..",
    "nn..niiiiiwwan.",
    "nwnniiiiiiwwwn.",
    "nawwwwiiwinwwwn",
    ".nawwwwwwinwwwn",
    ".naaaaawwwwwwn.",
    "nawnnaaaaaaaan.",
    "nan..nnwaannn..",
    "nn.....nnn.....",
)

DIGITS = ((".i.", "ii.", ".i.", ".i.", "iii"),
          ("iii", "..i", "iii", "i..", "iii"),
          ("iii", "..i", "iii", "..i", "iii"))


@lru_cache(None)
def tile(motif, mark=0):
    rows = [list("n" * SIDE) for _ in range(SIDE)]
    fill(rows, 0, 0, SIDE, 1, "e")
    fill(rows, 0, 1, SIDE - 1, 2, "u")
    fill(rows, 0, 1, SIDE - 1, 1, "o")
    fill(rows, 1, 3, 18, 16, "m")
    fill(rows, 2, 4, 17, 15, "d")
    fill(rows, 3, 5, 15, 13, "v")
    rows[3][2] = "j"
    if motif == "star":
        stamp(rows, 3, 4, STAR)
    else:
        stamp(rows, 3, 6, FISH)
        if motif == "blink":
            stamp(rows, 13, 11, ("ww", "nn"))
    if mark:
        fill(rows, 3, 2, 5, 7, "n")
        stamp(rows, 4, 3, DIGITS[mark - 1])
    return tuple("".join(row) for row in rows)


BIRD = (
    ".........ggg........",
    "........gigg........",
    ".........oo.........",
    ".......nnnnnn.......",
    ".....nnoorrrrnn.....",
    "....noorrrrrrrun....",
    "....nrrrrrrrrrun....",
    "...nroorroorrorun...",
    "...nuuuuuuuuuuuun...",
    "....nnvnnniiiiin....",
    "....nvnniiiiniinng..",
    "....nnniiiiiniingggn",
    "....nnniiiiiiiinoon.",
    "rr..nuuniiiiiiin....",
    ".rrruorrrrrrrrun....",
    "..uunvuuuuuuuun.....",
    "..nnvvnnniiiiiin....",
    ".nnbvvvnnniiiiin....",
    "nnvvnbvnnniiiiin....",
    ".nnnnnnnnniiiiwn....",
    "....nnnnnnnwwwn.....",
    ".....nnnnnnnnn......",
    "......ngn..ngn......",
    ".....nggggnggggn....",
    ".....noooonkkkkn....",
)


@lru_cache(None)
def shore(lift):
    width = WIDTH + 2 * PAD_X
    rows = [[color] * width for color in "p" * 7 + "h" * 6 + "t" * 10
            + "b" * 6 + "n" * 21 + "d" * 10]
    assert len(rows) == HEIGHT + 2 * PAD_Y
    stamp(rows, 20, 7, ("...sss...", ".sssssss.", ".sssssss.",
                        "sssssssss", "sssssssss", "sssssssss",
                        ".sssssss.", ".sssssss.", "...sss..."))
    for x, y, size, color in ((13, 14, 13, "t"), (27, 15, 7, "t"),
                              (3, 9, 8, "t"), (59, 9, 4, "t"),
                              (54, 10, 10, "t"), (72, 7, 13, "t")):
        fill(rows, x, y, size, 1, color)
    for x, y in ((16, 6), (32, 9), (27, 6), (60, 14)):
        stamp(rows, x, y, ("b...b", ".bbb."))
    for x in range(0, width - 5, 5):
        y = 17 + (x * x + 1) % 5 + (x // 5 * 3) % 4
        fill(rows, x, y, 5, 24 - y, "l")
        fill(rows, x + 2, y - 2, 2, 3, "l")
        fill(rows, x + 1, y + 1, 1, 1, "t")
    stamp(rows, 68, 8, (
        "....n....", "...nun...", "..nrrrn..", ".nnnnnnn.",
        "..bsssb..", "..bsgsb..", "nnnnnnnnn", ".nvvvvvn.",
        "..biitb..", "..biitb..", "..brrub..", "..brrub..",
        ".bliiitb.", ".bliiitb.", ".brrruub.", ".brrruub.",
        ".biiuitb.", "nbiiuitbn",
    ))
    for x, end in ((1, 19), (24, 35), (62, 89)):
        fill(rows, x, 25, end - x, 1, "v")
        fill(rows, x + 2, 26, end - x - 5, 1, "l")
    for x in (6, 23, 32, 58, 80):
        fill(rows, x, 22, 3, 8, "v")
        fill(rows, x, 22, 1, 6, "n")
        fill(rows, x, 22, 3, 1, "o")
    fill(rows, 0, 25, width, 1, "n")
    for x in (1, 77):
        fill(rows, x, 31, 14, 17, "v")
        for y in (33, 40, 47):
            fill(rows, x, y, 12, 1, "b")
    for x in range(1, width - 6, 7):
        fill(rows, x, 51 + x % 3, 5, 1, "m")
        fill(rows, x + 1, 55 + x % 4, 3, 1, "a")
        fill(rows, x, 54 + x % 4, 5, 1, "m")
    stamp(rows, 29 + PAD_X, 3 + PAD_Y - int(lift), BIRD)
    return tuple("".join(row) for row in rows)


def scene(plates, lift):
    rows = list(shore(lift))
    for i, plate in enumerate(plates):
        x = PAD_X + LEFT + SIDE * i
        for y, line in enumerate(plate, PAD_Y + TOP):
            rows[y] = rows[y][:x] + line + rows[y][x + SIDE:]
    return rows
