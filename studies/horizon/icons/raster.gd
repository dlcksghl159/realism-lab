extends SceneTree

# Original 16-unit pointer. The vertical seam is on integer texel boundaries.
const SVG = '<svg width="16" height="16" xmlns="http://www.w3.org/2000/svg">' + \
    '<path fill="%s" d="M8 1L8 10.5 1.5 14Z"/>' + \
    '<path fill="%s" d="M8 1L14.5 14 8 10.5Z"/></svg>'


func _initialize() -> void:
    var samples := {}
    for art in ["white", "pair"]:
        var palette := ["#ffffff", "#ffffff"] if art == "white" else ["#e0350d", "#077c89"]
        for scale in [1, 2, 3]:
            for treatment in ["raw", "repair", "premul"]:
                var src = Image.new()
                var status = src.load_svg_from_string(SVG % palette, scale)
                if status != OK or src.get_size() != Vector2i(16, 16) * scale:
                    quit(1)
                    return
                src.convert(Image.FORMAT_RGBA8)
                if treatment == "repair":
                    src.fix_alpha_edges()
                if treatment == "premul":
                    src.premultiply_alpha()
                samples[art + "-" + str(scale) + "-" + treatment] = src.get_data().hex_encode()
    var out = FileAccess.open("res://samples.json", FileAccess.WRITE)
    if not out:
        quit(2)
        return
    out.store_string(JSON.stringify(samples))
    out.close()
    quit(0)
