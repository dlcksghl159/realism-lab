extends RefCounted

## Top-left IDs. Pitch counts int32 samples. Positive IDs are item handles.
## Empty is 0. Negative pixels block. Never treat a negative result as a blank.
const BLOCKED := -1
const AMBIGUOUS := -2
const UNAVAILABLE := -3


static func pick(ids: PackedInt32Array, width: int, height: int, pitch: int,
        x: int, y: int, reach: int, lead: int, pass_id: int, request: int) -> int:
    if pass_id < 0 or pass_id != request or width <= 0 or height <= 0 or pitch < width:
        return UNAVAILABLE
    if height > ids.size() or pitch > ids.size() or pitch * height > ids.size():
        return UNAVAILABLE
    if x < 0 or y < 0 or x >= width or y >= height:
        return UNAVAILABLE
    if reach < 0 or lead < 0 or reach > 64 or lead > 64:
        return UNAVAILABLE
    var direct := ids[y * pitch + x]
    if direct != 0 or reach == 0:
        return maxi(BLOCKED, direct)

    var pad := reach + lead
    var key := 0
    const FAR_VALUE := 2147483647
    var a := FAR_VALUE
    var b := FAR_VALUE
    for j in range(maxi(0, y - pad), mini(height, y + pad + 1)):
        for i in range(maxi(0, x - pad), mini(width, x + pad + 1)):
            var k := maxi(BLOCKED, ids[j * pitch + i])
            if k == 0:
                continue
            var d: int = (x - i) * (x - i) + (y - j) * (y - j)
            if d < a:
                if key != k:
                    b = a
                a = d
                key = k
            elif key != k and d < b:
                b = d
    if a > reach * reach:
        return 0
    if b == FAR_VALUE:
        return key
    var delta := b - a - lead * lead
    return key if delta > 0 and delta * delta > 4 * a * lead * lead else AMBIGUOUS
