# The model uses metres. Only the display stand is enlarged, including the part spacing.
extends RefCounted


static func room() -> Sky:
	var image := Image.create(512, 256, false, Image.FORMAT_RGBF)
	for y in 256:
		var v := sin((0.5 - float(y) / 256.0) * PI)
		for x in 512:
			var h := float(x) / 512
			var value := Color(0.12, 0.09, 0.065) if v < 0.0 else Color(0.26, 0.32, 0.38)
			value *= 0.94 + 0.35 * abs(v)
			var pane := fposmod(h + 0.035, 0.25)
			if (
				pane < 0.148
				and v > 0.11
				and v < 0.78
				and abs(v - 0.49) > 0.017
				and abs(pane - 0.074) > 0.006
			):
				value += Color(2.86, 2.4, 1.82) if h < 0.5 else Color(1.18, 1.52, 1.96)
			if v > 0.95:
				value += Color(0.9, 0.99, 1.0)
			image.set_pixel(x, y, value)
	var mat := PanoramaSkyMaterial.new()
	mat.panorama = ImageTexture.create_from_image(image)
	var sky := Sky.new()
	sky.sky_material = mat
	return sky


static func light(parent: Node3D, from: Vector3, tint: Color, power: float, shadow: bool) -> void:
	var key := DirectionalLight3D.new()
	parent.add_child(key)
	key.light_color = tint
	key.light_energy = power
	key.light_specular = 0.71 if shadow else 0.32
	key.shadow_enabled = shadow
	key.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	key.shadow_bias = 0.03
	key.shadow_normal_bias = 0.46
	key.shadow_blur = 1.45
	key.directional_shadow_max_distance = 82
	key.position = from
	key.look_at(Vector3.ZERO)


static func setup(parent: Node3D) -> void:
	var world := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("172320")
	env.sky = room()
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.ambient_light_energy = 0.48
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.8
	if RenderingServer.get_current_rendering_method() == "forward_plus":
		env.ssao_enabled = true
		env.ssao_radius = 0.335
		env.ssao_intensity = 2.11
		env.ssao_power = 1.37
		env.ssao_light_affect = 0.33
	world.environment = env
	parent.add_child(world)
	light(parent, Vector3(-0.92, 1.48, -0.73), Color("ffead1"), 1.72, true)
	light(parent, Vector3(0.58, 0.48, 1.06), Color("d7e9ff"), 0.628, false)
