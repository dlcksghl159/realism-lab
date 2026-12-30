extends Control
## Desktop front end. Compare two viewports using a single playhead.
const Pair = preload("pair.gd")
const DATA := "res://data/"
const PAPER := Color("f7f5ee")
const INK := Color("12312a")
const DARK := Color("0e2822")
const SOFT := Color("405f55")
const PEACH := Color("ffb46d")
const GLASS := Color("0b211ede")
const TITLES := ["clock", "light", "tuck", "clip"]
const METHODS := ["native", "keysMode", "directMode", "pairedMode"]
const DIRS := {
	KEY_A: Vector2.LEFT,
	KEY_D: Vector2.RIGHT,
	KEY_S: Vector2.DOWN,
	KEY_W: Vector2.UP,
	KEY_J: Vector2.LEFT,
	KEY_L: Vector2.RIGHT,
	KEY_K: Vector2.DOWN,
	KEY_I: Vector2.UP
}
const FACES := {"ko": "kr", "ja": "jp", "zh-Hans": "sc", "zh-Hant": "tc"}
const ORDER := ["en", "ko", "ja", "zh-Hans", "zh-Hant", "es", "pt-BR", "de", "fr"]

var pair := Pair.new()
var catalog := {}
var language := "en"
var words := {}
var faces := {}
var body := FontVariation.new()
var status := Label.new()
var lang := OptionButton.new()
var brand := Label.new()
var tabs: Array[Button] = []
var selectors: Array[OptionButton] = []
var badges: Array[Label] = []
var flip := Button.new()
var run := Button.new()
var previous := Button.new()
var next := Button.new()
var progress := HSlider.new()
var mark := Button.new()
var time := Label.new()
var index := Label.new()
var wipe := Button.new()
var help := Label.new()
var shortcuts := Button.new()
var show_keys := false
var reset := Button.new()
var icon := TextureRect.new()
var play_icon: Texture2D
var pause_icon: Texture2D
var active := false
var playing := false
var cursor := 0.0


func _locale() -> String:
	var system := OS.get_locale().replace("-", "_").to_lower()
	var short := system.get_slice("_", 0)
	if short == "zh":
		for name in ["hant", "tw", "hk", "mo"]:
			if name in system:
				return "zh-Hant"
		return "zh-Hans"
	if short == "pt":
		return "pt-BR"
	return short if short in ORDER else "en"


func _face(file: String) -> FontFile:
	var face := FontFile.new()
	face.data = FileAccess.get_file_as_bytes(DATA + file + ".woff2")
	return face


func _ready():
	if DisplayServer.get_name() != "headless":
		get_window().min_size = Vector2i(920, 590)
	var path := DATA + "words.json"
	add_child(status)
	status.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	status.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	status.add_theme_font_size_override("font_size", 25)
	status.add_theme_color_override("font_color", INK)
	status.text = "Reedlight    /    Extract the complete project and reopen it."
	if not FileAccess.file_exists(path):
		return
	catalog = JSON.parse_string(FileAccess.get_file_as_string(path))
	language = _locale()
	words = catalog[language]
	theme = Theme.new()
	theme.default_font_size = 17
	for tag in FACES:
		faces[tag] = _face("reed-" + FACES[tag] + "-text")
	body.base_font = _face("instrument")
	body.variation_opentype = {"wght": 510}
	theme.default_font = body
	_fonts()
	status.text = words.setup
	queue_redraw()
	await get_tree().process_frame
	add_child(pair)
	if not pair.open():
		status.text = words.redo
		return
	status.hide()
	_build()
	active = true
	resized.connect(_arrange)
	select_language(ORDER.find(language))
	preset(0)
	_arrange()


func _fonts():
	var fallback: Array[Font] = []
	if language in faces:
		fallback.append(faces[language])
	for key in faces:
		if key != language:
			fallback.append(faces[key])
	body.fallbacks = fallback


func _box(fill: Color, radius: int, margin := 0, edge := Color.TRANSPARENT) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = fill
	style.set_corner_radius_all(radius)
	style.content_margin_left = margin
	style.content_margin_right = margin
	style.border_color = edge
	if edge.a > 0.0:
		style.set_border_width_all(2)
	return style


func _svg(path: String, shade := "#12312a") -> Texture2D:
	var image := Image.new()
	var source := '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">'
	source += '<path stroke="%s" stroke-width="1.85" stroke-linejoin="round" ' % shade
	source += 'stroke-linecap="round" fill="none" d="%s"/></svg>' % path
	image.load_svg_from_string(source)
	return ImageTexture.create_from_image(image)


func _button(button: Button, action: Callable, color := "soft"):
	add_child(button)
	var light := color == "soft" or color == "tabs"
	var base := Color.TRANSPARENT
	if color == "select":
		base = GLASS
	elif color == "play":
		base = PEACH
	var over := Color("e4eae1") if light else Color("28534a")
	if color == "play":
		over = Color("ffd3a3")
	var ink := INK if light or color == "play" else PAPER
	var radius := 24 if color == "play" else 9
	var pad := 15 if color in ["tabs", "select"] else 7
	var chosen := _box(INK if light else PEACH, radius, pad)
	button.add_theme_stylebox_override("normal", _box(base, radius, pad))
	button.add_theme_stylebox_override("disabled", _box(base.darkened(0.24), radius, pad))
	button.add_theme_stylebox_override("hover", _box(over, radius, pad))
	button.add_theme_stylebox_override("pressed", chosen)
	button.add_theme_stylebox_override("hover_pressed", chosen)
	button.add_theme_stylebox_override("focus", _box(Color.TRANSPARENT, radius, 0, Color("d57732")))
	for state in ["font_color", "font_hover_color", "font_focus_color"]:
		button.add_theme_color_override(state, ink)
	for state in ["font_pressed_color", "font_hover_pressed_color"]:
		button.add_theme_color_override(state, PAPER if light else DARK)
	button.add_theme_color_override("font_disabled_color", Color("a3b6ad"))
	button.focus_mode = FOCUS_ALL
	button.mouse_default_cursor_shape = CURSOR_POINTING_HAND
	button.mouse_filter = MOUSE_FILTER_STOP
	if button is OptionButton:
		button.fit_to_longest_item = false
		button.item_selected.connect(action)
		var popup: PopupMenu = button.get_popup()
		popup.add_theme_font_override("font", body)
		popup.add_theme_font_size_override("font_size", 18)
		popup.add_theme_constant_override("v_separation", 14)
		popup.add_theme_color_override("font_color", PAPER)
		popup.add_theme_color_override("font_hover_color", DARK)
		popup.add_theme_stylebox_override("panel", _box(DARK, 9, 10))
		popup.add_theme_stylebox_override("hover", _box(PEACH, 6, 8))
		button.add_theme_icon_override(
			"arrow", _svg("M7 10l5 5 5-5", "#12312a" if light else "#f7f5ee")
		)
	else:
		button.pressed.connect(action)


func _label(label: Label, color: Color, points: int):
	add_child(label)
	label.add_theme_color_override("font_color", color)
	label.add_theme_font_size_override("font_size", points)
	label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label.mouse_filter = MOUSE_FILTER_IGNORE


func _build():
	add_child(icon)
	var logo := Image.new()
	logo.load_svg_from_string(FileAccess.get_file_as_string(DATA + "crest.svg"))
	icon.texture = ImageTexture.create_from_image(logo)
	icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_label(brand, INK, 34)
	brand.add_theme_font_override("font", _face("lab-book"))
	brand.text = "Reedlight"
	for i in 4:
		var tab := Button.new()
		tab.toggle_mode = true
		_button(tab, preset.bind(i), "tabs")
		tabs.append(tab)
	_button(lang, select_language)
	for tag in ORDER:
		lang.add_item(catalog[tag].name)
	for i in 2:
		var mode := OptionButton.new()
		_button(mode, select_method.bind(i), "select")
		selectors.append(mode)
		var badge := Label.new()
		_label(badge, INK, 18)
		badge.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		badge.text = "A" if i == 0 else "B"
		badge.add_theme_stylebox_override("normal", _box(PAPER if i == 0 else PEACH, 8))
		badges.append(badge)
	_button(run, toggle, "play")
	play_icon = _svg("M8 4l12 8-12 8Z")
	pause_icon = _svg("M8 5v14m8-14v14")
	run.icon = play_icon
	_button(previous, step.bind(-1), "dark")
	previous.icon = _svg("M5 5v14m13-14L8 12l10 7Z", "#f7f5ee")
	_button(next, step.bind(1), "dark")
	next.icon = _svg("M19 5v14M6 5l10 7L6 19Z", "#f7f5ee")
	_button(mark, go_mark, "dark")
	mark.icon = _svg("M5 21V3h14l-4 5 4 5H5", "#ffb46d")
	for button in [run, previous, next, mark]:
		button.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		button.add_theme_constant_override("h_separation", 0)
	add_child(progress)
	progress.min_value = 1
	progress.step = 1
	progress.scrollable = false
	progress.value_changed.connect(_scrub)
	progress.mouse_default_cursor_shape = CURSOR_POINTING_HAND
	var track := _box(Color("668078"), 2)
	track.content_margin_top = 2
	track.content_margin_bottom = 2
	progress.add_theme_stylebox_override("slider", track)
	for name in ["grabber_area", "grabber_area_highlight"]:
		progress.add_theme_stylebox_override(name, _box(PEACH, 2))
	_label(index, PAPER, 16)
	index.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_label(time, Color("e2eae2"), 17)
	time.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_button(wipe, change_layout, "dark")
	wipe.icon = _svg("M4 5h16v14H4ZM12 3v18", "#f7f5ee")
	_button(flip, swap, "dark")
	flip.icon = _svg("M4 8h15l-4-4m5 12H5l4 4", "#f7f5ee")
	_button(shortcuts, show_hints)
	shortcuts.text = "?"
	shortcuts.toggle_mode = true
	_label(help, SOFT, 16)
	help.clip_text = true
	_button(reset, reset_view)
	reset.icon = _svg("M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6")


func _place(item: Control, x: float, y: float, w: float, h: float):
	item.position = Vector2(roundf(x), roundf(y))
	item.size = Vector2(roundf(w), roundf(h))


func _arrange():
	if not active:
		return
	var edge := 32
	var bottom := size.y - 142
	var width := size.x - edge * 2
	_place(icon, edge, 19, 55, 49)
	_place(brand, edge + 64, 16, 230, 54)
	_place(lang, size.x - edge - 183, 21, 183, 46)
	var x := roundf((size.x - 708) * 0.5)
	for i in 4:
		_place(tabs[i], x + 177 * i, 21, 171, 46)
	_place(pair, edge, 86, width, bottom - 86)
	for i in 2:
		var anchor := edge + 18.0
		if i == 1:
			anchor = size.x - edge - 18.0 - 354
		_place(badges[i], anchor, bottom - 60, 41, 41)
		_place(selectors[i], anchor + 48, bottom - 60, 306, 41)
	var y := bottom + 14
	_place(run, edge + 19, y, 48, 48)
	_place(previous, edge + 75, y, 46, 48)
	_place(next, edge + 121, y, 46, 48)
	_place(progress, edge + 183, y, width - 847, 48)
	_place(index, edge + width - 655, y, 110, 48)
	_place(time, edge + width - 540, y, 115, 48)
	_place(mark, edge + width - 425, y, 50, 48)
	_place(wipe, edge + width - 363, y, 172, 48)
	_place(flip, edge + width - 185, y, 170, 48)
	_place(shortcuts, edge, bottom + 84, 44, 44)
	_place(help, edge + 56, bottom + 79, width - 294, 58)
	_place(reset, edge + width - 224, bottom + 82, 224, 48)
	queue_redraw()


func _draw():
	draw_rect(Rect2(Vector2.ZERO, size), PAPER)
	if not active:
		return
	var y := pair.position.y + pair.size.y
	draw_rect(Rect2(pair.position, pair.size), DARK)
	draw_rect(Rect2(pair.position.x, y, pair.size.x, 76), DARK)


func select_language(n: int):
	language = ORDER[n]
	words = catalog[language]
	_fonts()
	lang.select(n)
	lang.tooltip_text = words.language
	lang.accessibility_name = words.language
	previous.accessibility_name = words.prev
	next.accessibility_name = words.next
	mark.accessibility_name = words.mark
	shortcuts.accessibility_name = words.shortcuts
	shortcuts.tooltip_text = words.shortcuts + "   [F1]"
	progress.accessibility_name = words.compare
	for i in 4:
		tabs[i].text = "0%d   %s" % [i + 1, words[TITLES[i]]]
	for i in 2:
		var menu := selectors[i]
		menu.clear()
		for key in METHODS:
			menu.add_item(words[key])
		menu.select(pair.sides[i])
		menu.accessibility_name = badges[i].text
	previous.tooltip_text = words.prev + "   [←]"
	next.tooltip_text = words.next + "   [→]"
	mark.tooltip_text = words.mark + "   [M]"
	flip.text = words.swap
	flip.tooltip_text = words.swap + "   [X]"
	reset.text = words.recenter
	reset.tooltip_text = words.recenter + "   [R]"
	_caption()
	_arrange()


func show_hints():
	show_keys = not show_keys
	shortcuts.set_pressed_no_signal(show_keys)
	_caption()


func _caption():
	wipe.text = words.both if pair.wipe else words.swipe
	wipe.tooltip_text = wipe.text + "   [V]"
	var commands = [words.orbit, words.rotateLight, words.dolly]
	if pair.wipe:
		commands.push_front(words.scrub)
	if show_keys:
		commands = [
			"W A S D    " + words.turnLabel,
			"Shift + W A S D    " + words.panLabel,
			"I J K L    " + words.lightLabel,
			"+ / −    " + words.zoomLabel
		]
		if pair.wipe:
			commands.append("[  ]    " + words.lineLabel)
	help.text = "     ·     ".join(commands)
	run.accessibility_name = words.pause if playing else words.run
	run.tooltip_text = (words.pause if playing else words.run) + "   [Space]"
	run.icon = pause_icon if playing else play_icon


func preset(i: int):
	playing = false
	pair.preset(i)
	for j in 4:
		tabs[j].set_pressed_no_signal(j == i)
	for j in 2:
		selectors[j].select(pair.sides[j])
	var length: int = Pair.FRAMES[i]
	progress.editable = length > 1
	# Setting the upper limit can clamp the old slider and emit value_changed.
	# The shot owns its opening exposure. Set its limits without seeking.
	var blocked := progress.is_blocking_signals()
	progress.set_block_signals(true)
	progress.max_value = maxi(2, length)
	progress.set_block_signals(blocked)
	run.disabled = length == 1
	mark.disabled = length == 1
	cursor = pair.frame
	_caption()
	_reading()


func select_method(method: int, side: int):
	pair.sides[side] = method
	selectors[side].select(method)
	pair.refresh()


func swap():
	var before := pair.sides
	pair.sides = Vector2i(before.y, before.x)
	for side in 2:
		selectors[side].select(pair.sides[side])
	pair.refresh()


func change_layout():
	pair.wipe = not pair.wipe
	pair.refresh()
	_caption()


func reset_view():
	pair.reset_view()


func _reading():
	var n := pair.frame + 1
	var total: int = Pair.FRAMES[pair.cut]
	progress.set_value_no_signal(n)
	previous.disabled = n <= 1
	next.disabled = n >= total
	index.text = "%d  /  %d" % [n, total]
	time.text = ("%.4f s" % pair.time).replace(
		".", "," if language in ["de", "es", "fr", "pt-BR"] else "."
	)


func _scrub(value: float):
	playing = false
	pair.set_frame(roundi(value) - 1)
	cursor = pair.frame
	_reading()
	_caption()


func step(delta: int):
	_scrub(pair.frame + 1 + delta)


func go_mark():
	_scrub(Pair.MARKS[pair.cut] + 1)


func toggle():
	if run.disabled:
		return
	if not playing and pair.frame == Pair.FRAMES[pair.cut] - 1:
		_scrub(1)
	playing = not playing
	_caption()


func _process(dt: float):
	if not playing:
		return
	var n: int = Pair.FRAMES[pair.cut]
	cursor = fposmod(cursor + dt * Pair.RATES[pair.cut], n)
	if floori(cursor) != pair.frame:
		pair.set_frame(floori(cursor))
		_reading()


func _input(event: InputEvent):
	if not active or not event is InputEventKey or not event.pressed:
		return
	if event.alt_pressed or event.meta_pressed or event.ctrl_pressed:
		return
	for popup in [lang, selectors[0], selectors[1]]:
		if popup.get_popup().visible:
			return
	if event.keycode in DIRS:
		var lamp: bool = event.keycode in [KEY_I, KEY_J, KEY_K, KEY_L]
		var mouse := MOUSE_BUTTON_MIDDLE if event.shift_pressed else MOUSE_BUTTON_LEFT
		pair.drag(MOUSE_BUTTON_RIGHT if lamp else mouse, DIRS[event.keycode] * 12.0)
		get_viewport().set_input_as_handled()
		return
	if (
		event.echo
		and (
			event.keycode
			not in [
				KEY_LEFT,
				KEY_RIGHT,
				KEY_EQUAL,
				KEY_PLUS,
				KEY_MINUS,
				KEY_BRACKETLEFT,
				KEY_BRACKETRIGHT
			]
		)
	):
		return
	match event.keycode:
		KEY_1, KEY_2, KEY_3, KEY_4:
			preset(event.keycode - KEY_1)
		KEY_F1:
			show_hints()
		KEY_BRACKETLEFT, KEY_BRACKETRIGHT:
			if pair.wipe:
				var dir := 1.0 if event.keycode == KEY_BRACKETRIGHT else -1.0
				pair.split = clampf(pair.split + dir * 0.025, 0.04, 0.96)
				pair.queue_redraw()
		KEY_SPACE:
			toggle()
		KEY_HOME:
			_scrub(1)
		KEY_END:
			_scrub(Pair.FRAMES[pair.cut])
		KEY_LEFT:
			step(-1)
		KEY_RIGHT:
			step(1)
		KEY_R:
			reset_view()
		KEY_V:
			change_layout()
		KEY_X:
			swap()
		KEY_M:
			go_mark()
		KEY_PLUS, KEY_EQUAL, KEY_KP_ADD:
			pair.magnify(1.12)
		KEY_MINUS, KEY_KP_SUBTRACT:
			pair.magnify(1.0 / 1.12)
		_:
			return
	get_viewport().set_input_as_handled()


func _notification(what):
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and active and playing:
		toggle()
