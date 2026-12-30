"""Original indexed brushwork for the bird. Each character is one texel."""

SIZE = 128, 64
COLORS = {
    ".": "112135", "x": "182e4b", "b": "204565", "B": "24628a",
    "d": "154855", "g": "176265", "k": "168280", "t": "15a497",
    "T": "2ac2ac", "s": "6cddbf", "S": "acebc8", "w": "fff4d9",
    "p": "ffd892", "y": "ffb144", "o": "f47733", "r": "ce4730",
    "R": "8d3242", "v": "562e49", "n": "071627", "e": "f9ead0",
}
RGB = {c: bytes.fromhex(code) for c, code in COLORS.items()}

# Upper left in the PNG and rows from tip toward root.
TILES = {
    "body": (2, 2, """
dkttTTkd
gkttTTtk
dkttTTtk
dkttSTtk
dgtTSTkt
ggkTTtkg
dggktkgg
dktgkgtk
gktTktTk
gktTSTtk
dgtTSTtk
dgkTTttk
dggktkkg
xgkgkgkd
dktTkktg
dktTtTkg
dgktTtkg
xdgkTkgd
xxdktkdx
xdkdgkgx
xdkTgkgd
xxgktgdx
xxdgkgdx
xxddgddx
"""),
    "matched": (12, 2, """
...xx...
..xbbx..
.xbBBbx.
xbBBTbbx
xbBTsBbx
xxbTTbxx
xxbgbbxx
.wwpssw.
xpyyypwx
xxoyyoxx
xbxxxxbx
xBsbbSBx
xbBTsBbx
xbgTTgbx
xkggkgkx
xktgktkx
xktStTgx
xgkTTkgx
xdgktgdx
xdggkgdx
xdgkkgdx
xdkttkgx
xdktTkgx
.xdggdx.
"""),
    "equal": (22, 2, """
.....xxbbxx.....
..xxbbBBBBbbxx..
xxbbBBTssTBBbbxx
xxxxbbTggTbbxxxx
xwwppyyyyyyppwwx
xxoooxxxxxxxooxx
xxBBssBbbBssBBxx
xxggkkTTTTkkggxx
xxkkttTssTttkkxx
xxddggkkkkggddxx
xxddkkttttkkddxx
..xxddggggddxx..
"""),
    "coarse": (40, 2, """
.xx.
xbbx
xBTx
xxxx
wypw
xoxx
sbbS
bTTb
ktTk
xggx
dttd
xggx
"""),
    "eye": (46, 2, """
ktTkkkgkkkk
yppwwwppppp
rooxx...xxx
dx..oyyyox.
x..ynnnnny.
xd.ynwwnny.
xw.ynnnnny.
oww.oyyyo.x
ypww.....pw
ooypwwwwwwy
rrooooyyyyo
"""),
    "crown": (60, 2, """
bdkttkdb
gkgkkgkg
ktTkgTtk
gktsstkg
gktTTtkg
ktkgkgtk
gsSkgtSg
gkttstkg
kgtTStgk
kkgtTgkk
gdkkkgdg
"""),
    "brow": (70, 2, """
ggxttdkgTtd
tdxkkxdkgtk
kgdgdxxdkgk
dgtkdggggdg
gxkddktkdkt
"""),
    "cover": (2, 30, """
xxdggkkkTtskTskgdkgxdggg
xdkttttStttkTtkksgdktttt
dktttkkkgggkkktkkgktkkgt
kttkkdgkkddgkgggkgtgkttt
ttkggdkkttkgdktTkgktTtgt
tkggkTtkgkTkkTtkdkttkgtk
gdkTStkkdtTtktkggTtkggkd
dgkTktgktTkggkgkTttgdkgg
xgktgggtktgdkdktstgggggt
ggtgkgtgkdkgtgTtkgggkktk
ggkgktkgkkTttktkggggktkt
kgdktkgdktttggggktkdkkgk
tggtkddkttkgddktTktdkTtg
tktkdgkTgkgdgksTktkktktg
kggdktTkkgdkstTkggktkgdk
dgdkttkgdgkTtkdgkttkgdkk
dgtTtkddktTtkddkttgddktg
gktkkgdkttkgdgktkgdgktkg
gkgdgdkttkgdgktkgdgktkgd
ggggdkttkgdgkttgdgktkgdk
ddgdkttggdgkttgdgktkgdkk
xdgktkgdgkTtkgdktTkgdktk
xdkkggdkttkgdgkttkgdkttg
.xddgdkkkgddgktkgddktkgd
"""),
    "tail": (30, 30, """
..xb..
.xBBx.
xbTTbx
xbtTbx
xxbbxx
xpwwpx
xxyoxx
xbxxbx
xBbbBx
xbTTbx
xgktgx
xgtTgx
xdkTdx
xggggx
xdkgdx
xddgdx
"""),
    "breast": (40, 30, """
rrroooppwppp
Rrooyppwwwwp
roooyypwwwwp
oooyyypwwpww
ooyyyyppyypw
ooyyyoyppyyw
rooyyooyyyyp
rroooooyyyyp
rrrooooyooyy
Rrroooooooyy
RRrroooooooo
vRRrroorooor
"""),
    "side": (56, 30, """
dgggggttggTggTtgktTtkTtk
xdgdgkgtgkgktgTtttgtktgg
xxddgggggtkgtggkgktkggkg
xdddddggkgkkgggkdkgdgggg
Rrrrrooyoooyyyoyypyppppw
Rrroooyyoyyyypyyypypwwww
vrrooyooyoyyoyyoyypypwww
vRRroroooyyooyoyypypwwww
"""),
    "rump": (84, 30, """
xggkkgdx
xdgktkgx
xbggtgbx
xxbtTbbx
xxbBBbxx
x.bBBx.x
..xbbx..
...xx...
"""),
}
TILES = {name: (x, y, art.split()) for name, (x, y, art) in TILES.items()}
for index, char in enumerate(COLORS):
    TILES[char] = (2 + 4 * index, 59, [char])

# Pack the studies' alternatives into the same image. Give each field a one-cell rim.
def atlas():
    w, h = SIZE
    image = list("." * (w*h))
    occupied = set()
    for name, (x0, y0, art) in TILES.items():
        a, b = len(art[0]), len(art)
        if any(len(row) != a for row in art):
            raise ValueError(f"{name} tile has uneven rows")
        for j in range(-1, b+1):
            for i in range(-1, a+1):
                x, y = x0+i, y0+j
                if not (0 <= x < w and 0 <= y < h) or (x, y) in occupied:
                    raise ValueError(f"tile overlap at {x}, {y} on {name}")
                occupied.add((x, y))
                image[y*w+x] = art[min(max(0, j), b-1)][min(max(0, i), a-1)]
    return tuple(RGB[c] for c in image)


def uv(name, s, t):
    """Normalized OBJ UV, starting at the lower left of the painting."""
    x, y, art = TILES[name]
    return (x + s*len(art[0]))/SIZE[0], 1 - (y + (1-t)*len(art))/SIZE[1]
