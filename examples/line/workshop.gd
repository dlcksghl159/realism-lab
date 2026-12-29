extends Node3D

const Assembly = preload("res://assembly.gd")
const Lights = preload("res://daylight.gd")
const PanelUI = preload("res://desk.gd")
const Test = preload("res://check.gd")
const ENLARGE = 100.0
const CYCLE = 8.0
const LENSES = ["Engine", "Running gear", "Piston", "Cargo", "Full train"]
const MOTION = [1.0, 0.5, 0.125]

var train := Assembly.new()
var camera := Camera3D.new()
var desk: PanelUI
var playing := false
var tick := 0.0
var speed := 0
var shot := 0
var yaw: float
var elevation: float
var width: float
var center: Vector3
var show_ui := true


func _ready() -> void:
	add_child(train)
	train.scale = Vector3.ONE * ENLARGE
	train.setup()
	Lights.setup(self)
	add_child(camera)
	camera.current = true
	camera.fov = 22
	camera.attributes = CameraAttributesPractical.new()
	camera.near = 0.025
	camera.far = 220
	desk = PanelUI.new()
	add_child(desk)
	desk.build(self)
	set_lens(0)
	if "--check" in OS.get_cmdline_user_args():
		Test.run.call_deferred(self)


func set_lens(k: int) -> void:
	shot = posmod(k, LENSES.size())
	match shot:
		0:
			center = Vector3(4, 16.83, 0)
			yaw = -0.625
			elevation = 0.36
			width = 168
		1:
			center = Vector3(-2, 10.9, 9.5)
			yaw = -0.069
			elevation = 0.121
			width = 100
		2:
			center = Vector3(-25.81, 10.42, -14.72)
			yaw = PI - 0.098
			elevation = 0.21
			width = 28
		3:
			center = Vector3(83, 17, 0)
			yaw = 0.56
			elevation = 0.56
			width = 126
		4:
			center = Vector3(41, 18.24, 0)
			yaw = -0.32
			elevation = 0.411
			width = 269
	refresh()


func aim() -> void:
	var sight := (center + Vector3(-41.5 - train.travel, 0, 0)) * 0.001 * ENLARGE
	var span := width * 0.001 * ENLARGE / (1.6 * 2.0 * tan(deg_to_rad(camera.fov * .5)))
	camera.position = (
		sight + span * Vector3(cos(elevation) * sin(yaw), sin(elevation), cos(elevation) * cos(yaw))
	)
	camera.look_at(sight)
	if desk:
		desk.plate.queue_redraw()
	var lens := camera.attributes as CameraAttributesPractical
	lens.dof_blur_far_enabled = shot == 0 or shot == 3
	lens.dof_blur_far_distance = span + 2.5
	lens.dof_blur_far_transition = 6.0
	lens.dof_blur_amount = 0.035


func refresh() -> void:
	train.pose(train.AMPLITUDE * sin(TAU * tick))
	aim()
	desk.refresh()


func scrub(v: float) -> void:
	playing = false
	tick = clampf(v, 0, 1)
	refresh()


func play() -> void:
	playing = not playing
	refresh()


func cargo(i: int) -> void:
	train.cargo(i)
	desk.refresh()


func quality() -> void:
	train.change_tier(not train.small)
	refresh()


func clip() -> void:
	train.select_clip(not train.optimized)
	refresh()


func pinned() -> void:
	train.select_clip(false, not train.compact)
	refresh()


func problem() -> void:
	playing = false
	# Reach the same instant as 47/60 of the engine clip. Track position is a sine.
	tick = asin((47.0 / 60.0) * TAU * train.ENGINE_RADIUS / train.AMPLITUDE) / TAU
	train.select_clip(true)
	set_lens(2)


func pace() -> void:
	speed = (speed + 1) % MOTION.size()
	desk.refresh()


func _process(delta: float) -> void:
	if playing:
		tick = fposmod(tick + delta * MOTION[speed] / CYCLE, 1)
		refresh()


func _input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_SPACE:
		play()
		get_viewport().set_input_as_handled()


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion and event.button_mask & MOUSE_BUTTON_MASK_LEFT:
		yaw -= event.relative.x * .005
		elevation = clampf(elevation + event.relative.y * .005, 0.022, 1.47)
		aim()
	if event is InputEventMouseButton and event.pressed:
		if (
			event.button_index == MOUSE_BUTTON_WHEEL_UP
			or event.button_index == MOUSE_BUTTON_WHEEL_DOWN
		):
			width = clampf(
				width * (0.91 if event.button_index == MOUSE_BUTTON_WHEEL_UP else 1.1), 20, 340
			)
			aim()
	if event is InputEventKey and event.pressed:
		if event.echo and not event.keycode in [KEY_COMMA, KEY_PERIOD]:
			return
		match event.keycode:
			KEY_1, KEY_2, KEY_3, KEY_4, KEY_5:
				set_lens(event.keycode - KEY_1)
			KEY_COMMA:
				scrub(tick - 1.0 / (CYCLE * 120.0))
			KEY_PERIOD:
				scrub(tick + 1.0 / (CYCLE * 120.0))
			KEY_C:
				cargo(train.load_id + 1)
			KEY_M:
				quality()
			KEY_G:
				problem()
			KEY_K:
				pinned()
			KEY_O:
				clip()
			KEY_R:
				scrub(0.0)
				set_lens(0)
			KEY_S:
				pace()
			KEY_H:
				show_ui = not show_ui
				desk.visible = show_ui
			KEY_ESCAPE:
				show_ui = true
				desk.visible = true
				playing = false
				desk.refresh()
			_:
				return
		get_viewport().set_input_as_handled()
