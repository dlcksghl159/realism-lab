extends Control
## Two synchronized views of four independent import paths for this bird.
## The cameras track the direct sample even if neither displayed side uses it.
const Light = preload("light.gd")
const Driver = preload("driver.gd")
const Clip = preload("morph_clip.gd")
const PATH := "res://data/"
const METHODS := ["native", "keys", "direct", "paired"]
const PAIRS := [[0, 2], [2, 3], [0, 3], [0, 3]]
const FRAMES := [144, 120, 1, 1345]
const MARKS := [80, 0, 0, 914]
const RATES := [24, 24, 0, 120]
const ZOOMS := [1.18, 3.18, 1.62, 1.38]
const TINT := Color("fff6df")

var jobs := []
var rooms := []
var sides := Vector2i(0, 2)
var cut := 0
var frame := 0
var time := 0.0
var wipe := false
var split := 0.5
var yaw := -4.0
var pitch := 4.0
var zoom := 1.18
var offset := Vector2.ZERO
var light_angle := 0.0
var elevation := 0.0
var held := 0
var divider := false
var ready_for_input := false
var extra_draw := false


func open() -> bool:
	var back := Image.load_from_file(PATH + "bank.webp")
	if not back or back.is_empty():
		return false
	for method in METHODS:
		var job := Driver.new()
		if not job.open(PATH + "kingfisher.glb", Clip, method):
			return false
		var room := Light.new()
		room.open(self, back, Vector2i(8, 8))
		room.view.render_target_update_mode = SubViewport.UPDATE_DISABLED
		room.view.add_child(job.stage)
		rooms.append(room)
		jobs.append(job)
	clip_contents = true
	mouse_filter = MOUSE_FILTER_STOP
	mouse_default_cursor_shape = CURSOR_DRAG
	resized.connect(refresh)
	ready_for_input = true
	preset(0)
	return true


func preset(index: int):
	cut = index
	sides = Vector2i(PAIRS[cut][0], PAIRS[cut][1])
	frame = MARKS[cut]
	reset_view()


func reset_view():
	yaw = -4
	pitch = 4
	zoom = ZOOMS[cut]
	offset = Vector2.ZERO
	light_angle = 0
	elevation = 0
	split = 0.5
	refresh()


func set_frame(next: int):
	frame = clampi(next, 0, FRAMES[cut] - 1)
	refresh()


func _clock():
	match cut:
		0:
			time = (2196 + frame) / 240.0
		1:
			time = 9.275
		2:
			time = 7.8
		3:
			time = frame / 120.0


func _viewport_size() -> Vector2i:
	var dims := Vector2(size.x if wipe else (size.x - 1) * 0.5, size.y)
	var scale_to_fit := minf(1.0, minf(1920.0 / maxf(dims.x, 1), 1200.0 / maxf(dims.y, 1)))
	return Vector2i((dims * scale_to_fit).round()).maxi(8)


func refresh():
	if not ready_for_input:
		return
	_clock()
	var shape := _viewport_size()
	var direction := Vector3(0.55, 0.37, -0.8)
	var spin := 1.2 * sin(TAU * frame / 120.0) if cut == 1 else 0.0
	direction = direction.rotated(Vector3.RIGHT, elevation)
	direction = direction.rotated(Vector3.UP, spin + light_angle)
	# Interpolate transforms before reading the body point for either camera.
	jobs[2].seek(time)
	var target := Light.center(jobs[2].stage)
	if cut == 1:
		target += Vector3(0.008, -0.054, 0.0)
	var basis := Basis.from_euler(Vector3(deg_to_rad(-pitch), deg_to_rad(yaw), 0.0))
	target += basis.x * offset.x + basis.y * offset.y
	for i in rooms.size():
		var room = rooms[i]
		if i != sides.x and i != sides.y:
			room.view.render_target_update_mode = SubViewport.UPDATE_DISABLED
			if room.view.size.x > 8:
				room.view.size = Vector2i(8, 8)
			continue
		if i != 2:
			jobs[i].seek(time)
		if room.view.size != shape:
			room.view.size = shape
			extra_draw = true
		room.yaw = yaw
		room.pitch = pitch
		room.zoom = zoom
		room.rim.light_energy = 1.05 if cut == 1 else 0.75
		room.rim.look_at(-direction)
		room.move(target)
		room.view.render_target_update_mode = SubViewport.UPDATE_ONCE
	queue_redraw()


func _process(_dt: float):
	if extra_draw:
		extra_draw = false
		refresh()


func _draw():
	if not ready_for_input:
		return
	var x := roundf(size.x * (split if wipe else 0.5))
	for side in 2:
		var tex: Texture2D = rooms[sides[side]].view.get_texture()
		var edge := x if side == 0 else size.x - x - 1
		var origin := 0.0 if side == 0 else x + 1.0
		var area := Rect2(origin, 0.0, edge, size.y)
		if wipe:
			var crop := Rect2(
				area.position / size * tex.get_size(), area.size / size * tex.get_size()
			)
			draw_texture_rect_region(tex, area, crop)
		else:
			draw_texture_rect(tex, area, false)
	draw_line(Vector2(x, 0), Vector2(x, size.y), Color(TINT, 0.8), 2 if wipe else 1)
	if wipe:
		var point := Vector2(x, roundf(size.y * 0.5))
		draw_circle(point, 20.0, TINT, true, -1.0, true)
		for side in [-1, 1]:
			var line := PackedVector2Array()
			for end in [Vector2(5, -5), Vector2(10, 0), Vector2(5, 5)]:
				line.append(point + Vector2(end.x * side, end.y))
			draw_polyline(line, Color("12312b"), 2.0, true)


func magnify(factor: float):
	zoom = clampf(zoom * factor, 0.65, 5.5)
	refresh()


func drag(button: int, delta: Vector2):
	match button:
		MOUSE_BUTTON_LEFT:
			yaw = wrapf(yaw - delta.x * 0.36, -180.0, 180.0)
			pitch = clampf(pitch + delta.y * 0.30, -84, 84)
		MOUSE_BUTTON_RIGHT:
			light_angle = wrapf(light_angle - delta.x * 0.012, -PI, PI)
			elevation = clampf(elevation + delta.y * 0.009, -1.4, 1.4)
		MOUSE_BUTTON_MIDDLE:
			offset += Vector2(-delta.x, delta.y) * 0.287 / (maxf(size.y, 1.0) * zoom)
			offset = offset.limit_length(0.15)
	refresh()


func _gui_input(event: InputEvent):
	if not ready_for_input:
		return
	if event is InputEventMouseButton:
		if event.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
			if event.pressed:
				var m := 1.12 if event.button_index == MOUSE_BUTTON_WHEEL_UP else 1.0 / 1.12
				magnify(pow(m, event.factor))
			return
		held = event.button_index if event.pressed else 0
		divider = (
			held == MOUSE_BUTTON_LEFT and wipe and absf(event.position.x - size.x * split) < 24
		)
		if event.double_click and held == MOUSE_BUTTON_LEFT:
			reset_view()
	elif event is InputEventMouseMotion:
		var near := wipe and absf(event.position.x - size.x * split) < 24
		mouse_default_cursor_shape = CURSOR_HSIZE if near or divider else CURSOR_DRAG
		if not event.button_mask:
			held = 0
			divider = false
		elif divider:
			split = clampf(event.position.x / size.x, 0.04, 0.96)
			queue_redraw()
		elif held:
			drag(held, event.relative)
