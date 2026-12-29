extends CanvasLayer

const PAPER := Color("fff7e7")
const MILK := Color("d0dbd6")
const BRASS := Color("ffca75")
const INK := Color("11211e")
const CLEAR := Color(0, 0, 0, 0)

var host
var plate: Control
var bar: HSlider
var toggle: Button
var mark: Label
var loss: Label
var detail: Button
var shorter: Button
var pinned: Button
var pace: Button
var load_name: Button
var lenses: Array[Button] = []
var normal := SystemFont.new()
var serif := SystemFont.new()
var bold := SystemFont.new()


func block(control: Control, x: float, y: float, w: float, h: float) -> void:
	control.position = Vector2(x, y)
	control.size = Vector2(w, h)
	add_child(control)


func paper(fill: Color, r: int = 10, stroke: Color = CLEAR) -> StyleBoxFlat:
	var box := StyleBoxFlat.new()
	box.bg_color = fill
	box.set_corner_radius_all(r)
	box.border_color = stroke
	box.set_border_width_all(1)
	return box


func band(y: float, h: float, flip: bool) -> void:
	var ramp := Gradient.new()
	ramp.colors = PackedColorArray([Color("041311ee"), Color("04131100")])
	var image := GradientTexture2D.new()
	image.width = 1
	image.height = 256
	image.gradient = ramp
	image.fill_from = Vector2(0, int(flip))
	image.fill_to = Vector2(0, int(not flip))
	var rect := TextureRect.new()
	rect.texture = image
	rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	block(rect, 0, y, 1440, h)


func label(text: String, x: int, y: int, w: int, h: int, sz: int, tint: Color, face: Font) -> Label:
	var l := Label.new()
	l.text = text
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.add_theme_font_override("font", face)
	l.add_theme_font_size_override("font_size", sz)
	l.add_theme_color_override("font_color", tint)
	l.add_theme_color_override("font_shadow_color", Color("0b121277"))
	l.add_theme_constant_override("shadow_offset_y", 1)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	block(l, x, y, w, h)
	return l


func button(text: String, help: String, x: int, y: int, w: int, action: Callable) -> Button:
	var b := Button.new()
	b.tooltip_text = help
	b.text = text
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.add_theme_font_override("font", bold)
	b.add_theme_font_size_override("font_size", 19)
	b.add_theme_color_override("font_color", PAPER)
	b.add_theme_color_override("font_hover_color", BRASS)
	b.add_theme_color_override("font_pressed_color", INK)
	b.add_theme_stylebox_override("normal", paper(Color("102520de"), 9, Color("97a69966")))
	b.add_theme_stylebox_override("hover", paper(Color("16382d"), 9, BRASS))
	b.add_theme_stylebox_override("focus", paper(CLEAR, 9, PAPER))
	b.add_theme_stylebox_override("pressed", paper(BRASS))
	b.pressed.connect(action)
	block(b, x, y, w, 48)
	return b


func select(b: Button, active: bool) -> void:
	b.add_theme_stylebox_override(
		"normal",
		paper(BRASS if active else Color("10211ddb"), 9, CLEAR if active else Color("97a69966"))
	)
	b.add_theme_color_override("font_color", INK if active else PAPER)


func build(parent) -> void:
	host = parent
	normal.font_names = PackedStringArray(["Segoe UI", "Helvetica Neue", "Noto Sans", "Arial"])
	serif.font_names = PackedStringArray(
		["Georgia", "Palatino Linotype", "Liberation Serif", "DejaVu Serif"]
	)
	bold.font_names = normal.font_names
	bold.font_weight = 620
	plate = Control.new()
	plate.mouse_filter = Control.MOUSE_FILTER_IGNORE
	plate.draw.connect(draw_clearance)
	block(plate, 0, 0, 1440, 900)
	band(0, 240, false)
	band(565, 335, true)
	label("THE ORCHARD LINE    /    ROLLING STOCK", 48, 30, 525, 28, 16, BRASS, bold)
	label("Engine No. 27", 44, 55, 506, 68, 49, PAPER, serif)
	var x := 645
	for i in host.LENSES.size():
		var w: int = [109, 169, 101, 107, 134][i]
		lenses.append(
			button(host.LENSES[i], "Camera " + str(i + 1), x, 44, w, host.set_lens.bind(i))
		)
		x += w + 11
	toggle = button("Run", "Run or pause · Space", 48, 695, 117, host.play)
	pace = button("1×", "Change speed · S", 177, 695, 84, host.pace)
	bar = HSlider.new()
	bar.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	bar.min_value = 0.0
	bar.max_value = 1.0
	bar.step = 0
	var track := paper(Color("eae6d8ac"), 3)
	track.content_margin_top = 4
	track.content_margin_bottom = 4
	var accent := paper(BRASS, 3)
	accent.content_margin_top = 4
	accent.content_margin_bottom = 4
	bar.add_theme_stylebox_override("slider", track)
	bar.add_theme_stylebox_override("grabber_area", accent)
	bar.add_theme_stylebox_override("grabber_area_highlight", accent)
	bar.value_changed.connect(host.scrub)
	block(bar, 296, 696, 650, 46)
	mark = label("", 962, 694, 122, 50, 21, PAPER, bold)
	mark.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	loss = label("", 1070, 694, 318, 50, 21, PAPER, bold)
	loss.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	var line := ColorRect.new()
	line.color = Color("d6e0d450")
	line.mouse_filter = Control.MOUSE_FILTER_IGNORE
	block(line, 48, 765, 1344, 1)
	load_name = button(
		"Apples +",
		"Cycle the wagon load · C",
		48,
		786,
		159,
		func(): host.cargo(host.train.load_id + 1)
	)
	detail = button("Full model", "Change model complexity · M", 217, 786, 162, host.quality)
	shorter = button("All keys", "Compare the shortened clip · O", 389, 786, 188, host.clip)
	button("Show the gap", "Jump to a piston mismatch · G", 587, 786, 183, host.problem)
	pinned = button(
		"Pinned keys", "Keep the contact times and quarter turns · K", 780, 786, 185, host.pinned
	)
	var note := label(
		"Drag to orbit    Scroll to zoom    H hides controls", 970, 784, 421, 48, 17, MILK, normal
	)
	note.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	label(
		"1–5    Cameras      •      ,  .    Step      •      S    Speed      •      C    Load      •      O    Compare      •      K    Pinned      •      R    Reset",
		48,
		842,
		1256,
		36,
		16,
		MILK,
		normal
	)


func refresh() -> void:
	plate.queue_redraw()
	var m = host.train
	toggle.text = "Pause" if host.playing else "Run"
	pace.text = ["1×", "½×", "⅛×"][host.speed]
	load_name.text = m.LOADS[m.load_id] + "   +"
	detail.text = "Light model" if m.small else "Full model"
	shorter.text = "Optimized" if m.optimized else ("Try optimizer" if m.compact else "All keys")
	pinned.text = ("%d keys" % m.retained) if m.compact else "Pinned keys"
	if not pinned.has_meta("active") or bool(pinned.get_meta("active")) != m.compact:
		select(pinned, m.compact)
		pinned.set_meta("active", m.compact)
	bar.set_value_no_signal(host.tick)
	mark.text = "%.3f s" % (host.tick * host.CYCLE)
	for i in lenses.size():
		if (
			not lenses[i].has_meta("active")
			or bool(lenses[i].get_meta("active")) != (i == host.shot)
		):
			select(lenses[i], i == host.shot)
			lenses[i].set_meta("active", i == host.shot)
	if not shorter.has_meta("reduced") or bool(shorter.get_meta("reduced")) != m.optimized:
		select(shorter, m.optimized)
		shorter.set_meta("reduced", m.optimized)
	var value: float = m.piston_error("f")
	loss.text = "Piston offset    %.4f mm" % value
	loss.add_theme_color_override("font_color", BRASS if value > 0.02 else PAPER)


func draw_clearance() -> void:
	if host.shot != 2 or host.playing:
		return
	var first: Node3D = host.train.joints["shaftf"]
	var mate: Node3D = host.train.joints["slidef"]
	var camera: Camera3D = host.camera
	var a: Vector2 = camera.unproject_position(first.to_global(Vector3(0.001, 0, 0)))
	var b: Vector2 = camera.unproject_position(mate.to_global(Vector3(-0.00096, 0, 0)))
	var inside := Rect2(40, 170, 1360, 448)
	if not inside.has_point(a) or not inside.has_point(b):
		return
	var left := minf(a.x, b.x)
	var right := maxf(a.x, b.x)
	var mid := clampf((left + right) * .5, 168, 1272)
	var span := a.distance_to(b)
	var level := maxf(a.y, b.y) + 92
	var aligned := span < 1
	if level > 610:
		level = minf(a.y, b.y) - 90
	var tone := Color("a8ffd2") if aligned else BRASS
	for mark in [a, b]:
		var point: Vector2 = mark
		var target := Vector2(mark.x, level)
		plate.draw_line(point, target, Color("071414cd"), 5, true)
		plate.draw_line(point, target, tone, 2, true)
		plate.draw_circle(point, 8, INK)
		plate.draw_circle(point, 5, tone)
		if aligned:
			break
	var caption: String = "Offset  %.4f mm" % host.train.piston_error("f")
	if not aligned:
		plate.draw_line(Vector2(left, level), Vector2(right, level), tone, 3, true)
	var h := level + 11 if level > a.y else level - 55
	plate.draw_style_box(paper(Color("0d2421f4"), 8, tone), Rect2(mid - 112, h, 224, 44))
	plate.draw_string(
		bold, Vector2(mid - 110, h + 29), caption, HORIZONTAL_ALIGNMENT_CENTER, 220, 20, tone
	)
