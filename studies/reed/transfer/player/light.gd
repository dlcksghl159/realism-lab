extends RefCounted
## Lighting and lens for the game import comparison. World lengths are meters.

var view: SubViewport
var camera: Camera3D
var sun: DirectionalLight3D
var rim: DirectionalLight3D
var fill: DirectionalLight3D
var focus := Vector3.ZERO
var yaw := -4.0
var pitch := 4.0
var zoom := 1.42


func open(parent: Node, image: Image, size := Vector2i(1280, 800)):
	view = SubViewport.new()
	view.own_world_3d = true
	view.size = size
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	view.msaa_3d = Viewport.MSAA_4X
	parent.add_child(view)
	var layer := CanvasLayer.new()
	layer.layer = -1
	view.add_child(layer)
	var bg := TextureRect.new()
	bg.texture = ImageTexture.create_from_image(image)
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(bg)
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	camera = Camera3D.new()
	camera.near = 0.35
	camera.far = 6.0
	var env := Environment.new()
	env.background_mode = Environment.BG_CANVAS
	env.background_canvas_max_layer = -1
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("b9ced2")
	env.ambient_light_energy = 0.32
	env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.88
	view.find_world_3d().environment = env
	camera.environment = env
	view.add_child(camera)
	sun = _lamp(Vector3(-0.7, 0.97, 0.55), Color("ffe9da"), 1.1, true)
	rim = _lamp(Vector3(0.55, 0.37, -0.8), Color("ffe2a1"), 0.75, false)
	fill = _lamp(Vector3(-0.27, -0.34, 0.9), Color("7fc6f8"), 0.26, false)
	move(Vector3.ZERO)


func _lamp(dir: Vector3, shade: Color, power: float, shadows: bool) -> DirectionalLight3D:
	var lamp := DirectionalLight3D.new()
	lamp.light_color = shade
	lamp.light_energy = power
	lamp.shadow_enabled = shadows
	lamp.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	lamp.directional_shadow_max_distance = 2.3
	lamp.shadow_bias = 0.01
	lamp.shadow_normal_bias = 0.8
	view.add_child(lamp)
	lamp.look_at(-dir)
	return lamp


static func center(stage: Node3D) -> Vector3:
	var body := stage.get_node("Alcedo") as Node3D
	return body.global_transform * Vector3(0, 0.032, 0) + Vector3(0, 0.007, 0)


func move(target: Vector3):
	focus = target
	var y := deg_to_rad(yaw)
	var p := deg_to_rad(pitch)
	var direction := Vector3(sin(y) * cos(p), sin(p), cos(y) * cos(p))
	camera.position = focus + 1.29 * direction
	camera.look_at(focus)
	var aspect := minf(1.0, float(view.size.x) / view.size.y)
	camera.fov = rad_to_deg(2.0 * atan(0.287 / (2.0 * 1.29 * zoom * aspect)))
