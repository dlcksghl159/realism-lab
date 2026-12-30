"""Original 24 by 40 sprite. The bottom edge midway between the boots is the pivot."""
COLORS = {
    '#': '#20273c', 'n': '#354362', 'b': '#477591', 'w': '#fff3c0',
    'r': '#ca4335', 'o': '#fe7140', 't': '#f69e48', 'y': '#ffda58',
    'a': '#a55735', 'g': '#209a91', 'l': '#80e2c1', 'p': '#844060',
}
# Left margin, then the painted run. A dot leaves a transparent pixel.
ROWS = [
    (12, '###'),
    (11, '#ywt#'),
    (11, '#ytt#'),
    (10, '##a##'),
    (8, '##oooot##'),
    (6, '##ottooorr##'),
    (5, '#ottttoooorrr#'),
    (4, '#otttoooooorrr#'),
    (4, '#tttoooooorrrr#'),
    (3, '#rrrooooooyyyrr#'),
    (2, '##rrrrrrr#ywy#rr##'),
    (2, '#nnnnnnnn#aaa#nnnn#'),
    (3, '##################'),
    (4, '#twa#bbbbbbbbbb##'),
    (4, '#yy#llbbbbbbbbbn#'),
    (4, '#ta#b##########n#'),
    (4, '##a#n##ww###ww#n#'),
    (5, '#a#n##ww###ww#n#'),
    (2, '###.##n########n#'),
    (1, '#oo##.##nbbbbbn##'),
    (1, '##too###rrrrrr##'),
    (2, '#rrooottttooor##'),
    (1, '#aaa##rooooorp#b#'),
    (1, '#ayyta####rp##gll#'),
    (1, '#aaya#ogllrr#gglg#'),
    (1, '#aaaa#ooglrr#ggygg#'),
    (1, '#aaa#ttoogpr#gyyg#b#'),
    (1, '#apa#ttoorr#ggggg#n#'),
    (2, '###.#ooro##ggggg#nn#'),
    (5, '#rrr#gggggggg#n##'),
    (5, '#wwa#gggggggg#wa#'),
    (6, '###n##yyyyyy##a#'),
    (7, '#nnnb#nnnnn###'),
    (7, '#bnnn##bnnn#'),
    (7, '#bbb#..#bbb#'),
    (7, '#nnn#..#nnn#'),
    (6, '#yttt#..#yttt#'),
    (6, '#yywwy#.#yywwy#'),
    (6, '#tttyy#.#tttyy#'),
    (6, '#######.#######'),
]


def pixels():
    for y, (left, row) in enumerate(ROWS):
        for x, key in enumerate(row, left):
            if key != '.':
                yield x, y, key


INK = list(pixels())
assert len(ROWS) == 40 and all(0 <= x < 24 and k in COLORS for x, y, k in INK)
SHOE = 36  # Bottom four rows, including the sole outline.
