extends SceneTree
## Compare the same synthetic peak at two offsets, then sample the real Blink node.
const Driver = preload("driver.gd")
const MODES := ["native", "keys", "direct", "paired"]
const PROBES := [-500, -110, -100, -99, -55, -10, -9, -1, 0, 1, 55, 110, 500]


func _initialize():
	run.call_deferred()


func _small(file: FileAccess):
	file.store_csv_line(["center_s", "delta_us", "linear", "step"])
	for center in [0.25, 10.0]:
		var a := Animation.new()
		a.length = 12.0
		a.add_track(Animation.TYPE_BLEND_SHAPE)
		a.add_track(Animation.TYPE_BLEND_SHAPE)
		a.track_set_interpolation_type(1, Animation.INTERPOLATION_NEAREST)
		for i in [-1, 0, 1]:
			for k in 2:
				a.blend_shape_track_insert_key(k, center + float(i) / 1000.0, 1.0 if i == 0 else 0.0)
		for delta in PROBES:
			var t: float = center + delta * 1.0e-6
			file.store_csv_line([
				str(center), str(delta), "%.9f" % a.blend_shape_track_interpolate(0, t),
				"%.9f" % a.blend_shape_track_interpolate(1, t)
			])
	file.close()


func run():
	var args := OS.get_cmdline_user_args()
	if args.size() != 3:
		printerr("Supply model.glb, morph_clip.gd and an existing output folder.")
		quit(2)
		return
	_small(FileAccess.open(args[2].path_join("peak.csv"), FileAccess.WRITE))
	var out := FileAccess.open(args[2].path_join("cuts.csv"), FileAccess.WRITE)
	out.store_csv_line(["mode", "field", "delta_us", "events", "mismatch", "max_component"])
	var state := GLTFState.new()
	var doc := GLTFDocument.new()
	state.set_handle_binary_image(3)
	var helper: Script = load(args[1])
	if doc.append_from_file(args[0], state) != OK:
		quit(2)
		return
	var source: Dictionary = state.json.animations[0]
	for mode in MODES:
		var job := Driver.new()
		if not job.open(args[0], helper, mode):
			quit(2)
			return
		root.add_child(job.stage)
		var node := job.stage.get_node("Alcedo/Head/Blink") as MeshInstance3D
		for channel in source.channels:
			var sampler: Dictionary = source.samplers[channel.sampler]
			if sampler.get("interpolation") != "STEP":
				continue
			var ticks: PackedFloat32Array = helper._block(state, sampler.input, "SCALAR", 1).to_float32_array()
			var scale: bool = channel.target.path == "scale"
			var data: PackedFloat32Array = helper._block(
				state, sampler.output, "VEC3" if scale else "SCALAR", 3 if scale else 1
			).to_float32_array()
			var width := 3 if scale else 4
			for delta in PROBES:
				var missed := 0
				var peak := 0.0
				for i in range(1, ticks.size()):
					var t: float = ticks[i] + delta * 1.0e-6
					var expected := (i if delta >= 0 else i - 1) * width
					if not job.seek(t):
						quit(3)
						return
					var error := 0.0
					for j in width:
						var read := node.scale[j] if scale else node.get_blend_shape_value(j)
						error = maxf(error, absf(data[expected + j] - read))
					if error > 1.0e-5:
						missed += 1
					peak = maxf(peak, error)
				out.store_csv_line([
					mode, channel.target.path, str(delta), str(ticks.size() - 1), str(missed), "%.9f" % peak
				])
		job.stage.free()
	out.close()
	print("Sampled four players, two steps, thirteen offsets")
	quit()
