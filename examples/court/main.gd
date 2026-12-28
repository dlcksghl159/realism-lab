extends Node3D
## The same mesh, animation player and clock. Only the chosen library changes.
const ImportPose = preload("res://import_pose.gd")
const PATHS := ["exchange", "heron", "ember"]
const AMBER := Color("ffb283")
const TEAL := Color("9de9ed")
const HALF := Color("bac8d5")
const WHITE := Color("fff6ea")
const BG := Color("10171f")
const ZOOM := [6.3, 4.35, 2.6]
const READY := [60.0, 2.0, 34.0, 94.0, 122.0, 10.0, 158.0, 2.0, 154.0]

var camera := Camera3D.new()
var model: Node3D
var player: AnimationPlayer
var actor := 0
var clip := 0
var clips: Array[String] = []
var exact := false
var curs := 0.0
var playing := false
var drag := false
var bearing := 0.0
var tilt := 0.12
var zoom_index := 0
var speeds := [0.1, 0.25, 0.5, 1.0]
var ui := CanvasLayer.new()
var moves := OptionButton.new()
var models := OptionButton.new()
var speed := OptionButton.new()
var method := OptionButton.new()
var switcher := Button.new()
var track := HSlider.new()
var readout := Label.new()
var counter := Label.new()
var debug_text := Label.new()
var source := PackedFloat32Array()
var skeleton: Skeleton3D
var bone := -1
var anchor := Vector3.ZERO
var tip_position := Vector3.ZERO
var reference := Vector3.ZERO
var marks := Control.new()
var test := false


func _ready() -> void:
	test = "--check" in OS.get_cmdline_user_args()
	build_set()
	build_ui()
	source = FileAccess.get_file_as_bytes("res://models/tips.bin").to_float32_array()
	if source.size() != 70713 or not change_actor(0):
		failed()
		return
	if test:
		verify.call_deferred()


func failed() -> void:
	playing = false
	debug_text.text = "Unable to load the kit. Extract all files and open project.godot."
	push_error(debug_text.text)
	if test:
		get_tree().quit(1)


func build_set() -> void:
	var studio := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("0a1422")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("dce9ff")
	env.ambient_light_energy = 0.6
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.89
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	var sky := Sky.new()
	var gradient := ProceduralSkyMaterial.new()
	gradient.sky_top_color = Color("94b6ce")
	gradient.sky_horizon_color = Color("e1edfc")
	gradient.ground_bottom_color = Color("35323b")
	gradient.ground_horizon_color = Color("686272")
	gradient.sky_curve = 0.22
	sky.sky_material = gradient
	env.sky = sky
	studio.environment = env
	add_child(studio)
	add_child(camera)
	camera.fov = 32.0
	camera.near = 0.02
	var floor_mesh := MeshInstance3D.new()
	var shape := PlaneMesh.new()
	shape.size = Vector2(70.0, 70.0)
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = """
	shader_type spatial;
	render_mode specular_disabled;
	varying vec2 centre;
	void vertex() {
	    centre = VERTEX.xz;
	}
	void fragment() {
	    float w = 1.0 - smoothstep(1.25, 9.0, length(centre));
	    ALBEDO = vec3(0.084, 0.11, 0.151) * w;
	    ROUGHNESS = 1.0;
	    SPECULAR = 0.0;
	    EMISSION = vec3(0.113,0.149,0.197);
	}
	"""
	shape.material = mat
	floor_mesh.mesh = shape
	floor_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(floor_mesh)
	lamp(Vector3(-3,5.5,3.6), Color("ffe6bf"), 1.6, true)
	lamp(Vector3(-1,1,-4), Color("a2cdf1"), 0.75, false)
	lamp(Vector3(4,1.8,0.4), Color("fff3d9"), 1.45, false)


func lamp(at: Vector3, shade: Color, gain: float, shadow: bool) -> void:
	var light := DirectionalLight3D.new()
	light.sky_mode = DirectionalLight3D.SKY_MODE_LIGHT_ONLY
	light.light_color = shade
	light.light_energy = gain
	light.shadow_enabled = shadow
	light.directional_shadow_max_distance = 13.0
	light.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	light.shadow_normal_bias = 0.5
	light.shadow_bias = 0.05
	add_child(light)
	light.position = at
	light.look_at(Vector3.ZERO)


func frame_view() -> void:
	var target := Vector3(-0.25,1.023,0.03) if actor == 0 else Vector3(0,1.023,0.15)
	if zoom_index == 2:
		target.y += 0.27
	var top := cos(tilt)
	var offset := Vector3(sin(bearing)*top, sin(tilt), cos(bearing)*top)
	camera.position = target + offset * ZOOM[zoom_index]
	camera.look_at(target)
	marks.queue_redraw()


func reset_view() -> void:
	tilt = 0.09
	bearing = -1.49 if actor == 0 else -0.59
	zoom_index = 0
	frame_view()


func change_actor(value: int) -> bool:
	var loaded := ImportPose.open("res://models/" + PATHS[value] + ".glb")
	if loaded.is_empty():
		return false
	if model:
		model.free()
	actor = value
	model = loaded.scene
	player = loaded.player
	clips = loaded.clips
	add_child(model)
	var prefix := "Ember" if actor == 2 else "Heron"
	var mesh := model.find_child(prefix + "_coat",true,false) as MeshInstance3D
	if not mesh:
		return false
	skeleton = mesh.get_node(mesh.skeleton) as Skeleton3D
	bone = skeleton.find_bone(prefix + "_sword")
	if bone < 0:
		return false
	var edge := Vector3(-0.293, 0.8321, 0.9343)
	var found := false
	for i in mesh.skin.get_bind_count():
		if mesh.skin.get_bind_name(i) == skeleton.get_bone_name(bone) or mesh.skin.get_bind_bone(i) == bone:
			anchor = mesh.skin.get_bind_pose(i) * edge
			found = true
	if not found:
		return false
	for child in model.find_children("*","MeshInstance3D",true,false):
		child.extra_cull_margin = 3.0
	models.select(value)
	moves.clear()
	for item in clips:
		moves.add_item(item)
	reset_view()
	select_clip(0)
	return true


func select_clip(i: int) -> void:
	clip = i
	moves.select(i)
	track.max_value = round(player.get_animation(clips[clip]).length * 120.0)
	curs = 154.0 if actor == 0 else READY[clip]
	apply_method(method.selected)


func apply_method(i: int) -> void:
	set_running(false)
	exact = i == 1
	method.select(i)
	var key := ("Source/" if exact else "") + clips[clip]
	player.play(key,0.0)
	player.pause()
	present()


func set_running(enabled: bool) -> void:
	playing = enabled
	switcher.text = "Pause" if playing else "Play"


func scrub(t: float) -> void:
	set_running(false)
	curs = clampf(t, 0.0, track.max_value)
	present()


func present() -> void:
	var k := roundi(curs * 8.0)
	var index := k * 2
	if actor != 0:
		index = k + 2 * (794 * 8 + 1)
		for i in clip:
			index += roundi(player.get_animation(clips[i]).length * 960.0) + 1
	var t := k / 960.0
	track.set_value_no_signal(k / 8.0)
	player.seek(t,true,true)
	tip_position = skeleton.global_transform * skeleton.get_bone_global_pose(bone) * anchor
	reference = Vector3(source[index*3],source[index*3+1],source[index*3+2])
	var error := reference.distance_to(tip_position) * 1000.0
	readout.text = ("<0.01" if error < 0.005 else "%.2f" % error) + " mm"
	readout.add_theme_color_override("font_color", TEAL if error < 1 else AMBER)
	counter.text = "%.3f s" % t
	marks.queue_redraw()


func _process(delta: float) -> void:
	if playing:
		curs += delta * speeds[speed.selected] * 120.0
		if curs > track.max_value:
			curs = fmod(curs, track.max_value)
		present()


func tile(tone: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = tone
	style.set_corner_radius_all(6)
	style.content_margin_left = 12
	style.content_margin_right = 12
	return style


func put(c: Control, x: int, y: int, w: int, h: int, text: String = "", size: int = 18, tint: Color = WHITE) -> void:
	ui.add_child(c)
	if c is Label:
		c.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if c is BaseButton:
		c.add_theme_stylebox_override("normal",tile(Color("293545")))
		c.add_theme_stylebox_override("hover",tile(Color("3d4d62")))
		c.add_theme_stylebox_override("pressed",tile(Color("4b5970")))
		c.add_theme_color_override("font_hover_color",WHITE)
	if text:
		c.set("text", text)
	c.add_theme_font_size_override("font_size", size)
	c.add_theme_color_override("font_color",tint)
	c.position = Vector2(x,y)
	c.size = Vector2(w,h)


func btn(x: int,y: int,w: int,title: String,task: Callable) -> void:
	var action := Button.new()
	put(action,x,y,w,44,title)
	action.pressed.connect(task)


func strip(y: int,h: int) -> void:
	var rect := ColorRect.new()
	rect.color = BG
	rect.position = Vector2(0,y)
	rect.size = Vector2(1280,h)
	ui.add_child(rect)


func build_ui() -> void:
	add_child(ui)
	put(marks,0,0,1280,720)
	marks.mouse_filter = Control.MOUSE_FILTER_IGNORE
	marks.draw.connect(overlay)
	strip(0,76)
	strip(588,132)
	put(Label.new(),32,12,258,52,"Between the Keys",25)
	put(Label.new(),279,12,200,52,"REALISM LAB",14,AMBER)
	put(models,566,16,154,44)
	for item in ["Pair","Heron","Ember"]:
		models.add_item(item)
	models.item_selected.connect(func(i: int) -> void:
		if not change_actor(i):
			failed()
	)
	put(moves,730,16,245,44)
	moves.item_selected.connect(select_clip)
	put(method,985,16,263,44)
	method.add_item("Imported at 30 Hz")
	method.add_item("Original key times")
	method.item_selected.connect(apply_method)
	put(track,32,604,1216,24)
	track.step = 0.125
	track.value_changed.connect(scrub)
	put(switcher,32,647,100,44,"Play",18,AMBER)
	switcher.pressed.connect(func() -> void: set_running(not playing))
	btn(143,647,70,"−1",func() -> void: scrub(track.value - 1.0))
	btn(223,647,70,"+1",func() -> void: scrub(track.value + 1.0))
	put(speed,307,647,124,44)
	for item in ["0.1×","0.25×","0.5×","1×"]:
		speed.add_item(item)
	speed.select(1)
	put(counter,448,647,117,44)
	btn(571,647,102,"Zoom",func() -> void:
		zoom_index = (zoom_index + 1) % ZOOM.size()
		frame_view()
	)
	btn(683,647,106,"Reset",reset_view)
	btn(799,647,110,"Key pose",func() -> void: select_clip(clip))
	put(Label.new(),945,647,129,44,"TIP ERROR",15,HALF)
	put(readout,1060,647,195,44,"",24,AMBER)
	put(debug_text,33,97,1160,30,"Drag to turn     ·     Ring = source     ·     Dot = playback",15,HALF)
	debug_text.mouse_filter = Control.MOUSE_FILTER_IGNORE
	debug_text.add_theme_color_override("font_shadow_color",Color.BLACK)
	debug_text.add_theme_constant_override("shadow_offset_y",1)
	frame_view()


func overlay() -> void:
	if not model or camera.is_position_behind(tip_position) or camera.is_position_behind(reference):
		return
	var a := camera.unproject_position(reference)
	var b := camera.unproject_position(tip_position)
	marks.draw_dashed_line(a,b,Color("e9ecea"),1.7,5.0)
	marks.draw_arc(a,8.0,0.0,TAU,32,TEAL,2.7,true)
	marks.draw_circle(b,4.25,AMBER,true,-1.0,true)


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		drag = false
		set_running(false)


func _input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		drag = event.pressed and event.position.y > 76 and event.position.y < 588
	if event is InputEventMouseMotion and drag:
		bearing -= event.relative.x * 0.009
		tilt = clampf(tilt + event.relative.y * 0.006,-0.16,1.2)
		frame_view()


func _unhandled_key_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and player:
		match event.keycode:
			KEY_LEFT: scrub(track.value - 1)
			KEY_RIGHT: scrub(track.value + 1)
			KEY_SPACE: set_running(not playing)
			KEY_HOME: reset_view()


func verify() -> void:
	var capture := "--capture" in OS.get_cmdline_user_args()
	var peak := 0.0
	var frames := 0
	for i in PATHS.size():
		if i > 0 and not change_actor(i):
			failed()
			return
		for j in clips.size():
			select_clip(j)
			apply_method(0)
			var original := tip_position.distance_to(reference) * 1000.0
			if i == 0 and absf(original - 355.38) > 0.02:
				failed()
				return
			if capture and j == 0:
				await snapshot(PATHS[i] + "-before")
			apply_method(1)
			if capture and j == 0:
				await snapshot(PATHS[i] + "-after")
			for k in roundi(track.max_value * 8) + 1:
				scrub(k / 8.0)
				peak = maxf(peak, tip_position.distance_to(reference) * 1000.0)
				frames += 1
		if peak >= 1.0:
			failed()
			return
	print("Verified ", frames, " tip samples including both palettes. Worst error in mm ",peak)
	get_tree().quit()


func snapshot(key: String) -> void:
	await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var file := "res://" + key + ".png"
	if get_viewport().get_texture().get_image().save_png(file) != OK:
		push_error("Could not capture view")
