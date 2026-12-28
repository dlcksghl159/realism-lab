extends Node3D
## Farwater. Physics owns the crossing. The menu owns the input stream
## while open. No direct browser events are needed to play.

const Crossing = preload("res://src/crossing.gd")
const Tracker = preload("res://src/tracker.gd")
const World = preload("res://src/world.gd")
const Helm = preload("res://src/helm.gd")
const HUD = preload("res://src/dashboard.gd")

var game: Crossing
var camera: Tracker
var world: World
var sound := preload("res://src/sound.gd").new()
var shore := preload("res://src/shore.gd").new()
var signal_light := preload("res://src/beacon.gd").new()
var hud: HUD
var helm: Helm
var inspector := preload("res://src/trace.gd").new()
var ticks := 0
var retry := false
var focused := true
var finished := 0.


func _ready() -> void:
	world = World.new()
	add_child(world)
	add_child(sound)
	world.ocean.set_shader_parameter("wash",3.0)
	game = Crossing.new()
	add_child(game)
	add_child(shore)
	shore.populate(game.port.wharf)
	world.ocean.set_shader_parameter("buoys",shore.centres())
	camera = Tracker.new()
	add_child(camera)
	camera.home(game,true)
	signal_light.root_point = game.port.beacon
	add_child(signal_light)
	helm = Helm.new()
	helm.restore()
	helm.audio_device = sound.supported
	var overlay := CanvasLayer.new()
	add_child(overlay)
	hud = HUD.new()
	hud.helm = helm
	hud.game = game
	hud.camera = camera
	overlay.add_child(hud)
	hud.command.connect(on_command)
	game.cue.connect(on_cue)
	Input.joy_connection_changed.connect(pad_changed)
	on_command("setup")
	if inspector.open():
		RenderingServer.frame_post_draw.connect(observe)


func observe() -> void:
	inspector.observe(self)


func on_command(kind: String) -> void:
	match kind:
		"setup":
			world.reflect_scene(helm.options.mirror)
			camera.simple = helm.options.simple
			camera.reverse = helm.options.invert
			sound.gate(helm.options.sound,world.locked)
		"mode":
			world.locked = not focused or hud.page not in [HUD.PLAY,HUD.FINISH]
			sound.gate(helm.options.sound,world.locked)
		"again","retry":
			retry = true
		"recover":
			helm.edges["return"] = true


func on_cue(kind: String) -> void:
	if kind == "return":
		camera.home(game,true)
	hud.signal_job(kind)
	sound.cue(kind,game)


func pad_changed(device: int, connected: bool) -> void:
	var lost := not connected and helm.pad==device and helm.scheme==Helm.Scheme.PAD
	if lost:
		suspend()
	helm.joystick(device,connected)
	if lost and hud.page==HUD.MAPPING:
		hud.change(HUD.MAPPING)


func suspend() -> void:
	if not is_instance_valid(hud):
		return
	helm.clear()
	game.pending = 0.
	game.actor.queued = 0.
	if hud.capture:
		hud.capture = ""
		hud.warning = ""
	if hud.page == HUD.PHOTO:
		hud.photo.reset_input()
	if not hud.page and game.stage < 3:
		hud.change(HUD.PAUSE)


func _notification(what: int) -> void:
	if not is_instance_valid(hud):
		return
	if what in [NOTIFICATION_APPLICATION_FOCUS_OUT,NOTIFICATION_WM_WINDOW_FOCUS_OUT]:
		focused = false
		if ticks>3:
			suspend()
		hud.set_process(false)
		on_command("mode")
	elif what in [NOTIFICATION_APPLICATION_FOCUS_IN,NOTIFICATION_WM_WINDOW_FOCUS_IN]:
		focused = true
		hud.set_process(true)
		on_command("mode")


func _input(event: InputEvent) -> void:
	if not focused or not is_instance_valid(hud):
		return
	if not sound.unlocked and (event is InputEventKey or event is InputEventScreenTouch or event is InputEventJoypadButton or event is InputEventMouseButton):
		sound.start()
	if hud.page:
		hud.menu_event(event)
		return
	if game.stage >= 3:
		return
	if event is InputEventKey and event.pressed and not event.echo:
		if event.physical_keycode in [KEY_ESCAPE,KEY_P]:
			helm.scheme = Helm.Scheme.KEYS
			suspend()
			return
	if event is InputEventJoypadButton and event.pressed and event.button_index == JOY_BUTTON_START:
		helm.scheme = Helm.Scheme.PAD
		helm.pad = event.device
		suspend()
		return
	if event is InputEventMouseButton and event.pressed and hud.hit(event.position) == "pause":
		suspend()
		return
	if event is InputEventScreenTouch:
		var pos: Vector2 = event.position/hud.units
		var button := hud.hit(event.position)
		if event.pressed and button=="pause":
			helm.scheme = Helm.Scheme.TOUCH
			suspend()
			return
		if not button:
			button = "move" if (pos.x < hud.bounds.x*.5)!=bool(helm.options.swap) else "look"
		helm.touch(event,pos,button)
	elif event is InputEventScreenDrag:
		helm.motion(event,hud.units)
	else:
		helm.process(event)


func _physics_process(dt: float) -> void:
	if world.locked:
		return
	ticks += 1
	if retry:
		finished = 0.
		game.restart()
		hud.hold = 0.
		retry = false
	var turn := helm.turn(dt)
	if not turn.is_zero_approx():
		camera.orbit(turn)
	if helm.take("home"):
		camera.home(game)
	var direction := camera.stick(helm.move())
	var slow := helm.held.values().has("slow")
	game.advance(dt,direction,slow,helm.take("jump"),helm.take("use"),helm.take("return"),helm.options.assist)
	if not sound.unlocked and game.active:
		sound.start()
	sound.adjust(game,dt)
	camera.collision(game,dt)
	world.ocean.set_shader_parameter("ferry_x",game.port.surfaces[1].position.x)
	world.ocean.set_shader_parameter("ferry_speed",game.port.current_speed)
	if game.stage >= 3:
		finished += dt
		if not hud.page and finished >= (0.33 if camera.simple else 1.64):
			hud.change(HUD.FINISH)
	if ticks==8:
		print("VISUAL READY")


func _process(dt: float) -> void:
	if not world.locked:
		shore.update(world.clock + dt)
		world.ocean.set_shader_parameter("buoys",shore.centres())
		camera.follow(game,dt)
		if finished > 0.:
			camera.finale(finished)
		signal_light.update(game,finished,camera.simple)
