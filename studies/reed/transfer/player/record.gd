extends "sample.gd"
## Read the CPU bake on triangle meshes or the actual Forward+ point draw.
## Project, model and helper are all local. See ../godot.md for the command.

const Driver = preload("driver.gd")
const Capture = preload("packet.gd")
var view: SubViewport
var capture
var points := {}


func _points(stage: Node3D) -> bool:
	capture = Capture.new()
	var cam := Camera3D.new()
	cam.compositor = Compositor.new()
	cam.compositor.compositor_effects = [capture]
	cam.position = Vector3(0, 0, 2)
	cam.environment = Environment.new()
	cam.environment.background_mode = Environment.BG_COLOR
	cam.environment.background_color = Color.BLACK
	view.add_child(cam)
	stage.visible = false
	var shader := Shader.new()
	shader.code = FileAccess.get_file_as_string("res://ruler.gdshader")
	var count := 0
	for part in ["Left wing", "Right wing"]:
		var original: MeshInstance3D = stage.find_child(part, true, false)
		var source: ArrayMesh = original.mesh
		var mesh := ArrayMesh.new()
		mesh.blend_shape_mode = source.blend_shape_mode
		for j in source.get_blend_shape_count():
			mesh.add_blend_shape(source.get_blend_shape_name(j))
		var arrays := source.surface_get_arrays(0)
		arrays[Mesh.ARRAY_INDEX] = null
		if arrays[0].size() != 2995:
			return false
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_POINTS, arrays, source.surface_get_blend_shape_arrays(0))
		var instance := MeshInstance3D.new()
		instance.mesh = mesh
		instance.ignore_occlusion_culling = true
		instance.extra_cull_margin = 10.0
		instance.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var material := ShaderMaterial.new()
		material.shader = shader
		material.set_shader_parameter("offset", count)
		instance.material_override = material
		count += arrays[0].size()
		view.add_child(instance)
		points[original] = instance
	return true


func _copy():
	for original in points:
		var instance: MeshInstance3D = points[original]
		instance.global_transform = original.global_transform
		for j in original.get_blend_shape_count():
			instance.set_blend_shape_value(j, original.get_blend_shape_value(j))


func _cpu(stage: Node3D, out: FileAccess):
	var pose := stage.get_node("Alcedo/Head").global_transform as Transform3D
	var axes := PackedVector3Array([pose.basis.x, pose.basis.y, pose.basis.z, pose.origin])
	out.store_buffer(axes.to_byte_array())
	for part in GROUPS:
		for vec in shape(stage.find_child(part, true, false), null):
			out.store_buffer(vec.to_byte_array())


func _run(args: PackedStringArray) -> bool:
	var gpu := args[3] == "gpu"
	var job := Driver.new()
	if not job.open(args[0], load(args[1]), args[2]):
		return false
	view = SubViewport.new()
	view.own_world_3d = true
	view.size = Vector2i(384, 256)
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(view)
	view.add_child(job.stage)
	if gpu and not _points(job.stage):
		return false
	var times := FileAccess.get_file_as_string(args[4]).strip_edges().split("\n", false)
	var result := FileAccess.open(args[5], FileAccess.WRITE)
	if not result or not times.size():
		return false
	var last := 0
	for line in times:
		if not job.seek(line.to_float()):
			return false
		if gpu:
			_copy()
		await RenderingServer.frame_post_draw
		if gpu:
			var snap: Array = capture.fetch()
			if snap[0] != last + 1 or snap[1].size() != Capture.BYTES:
				return false
			last = snap[0]
			result.store_buffer(snap[1])
		else:
			_cpu(job.stage, result)
	if result.get_error() != OK:
		return false
	result.close()
	print(args[2], " / ", args[3], " / ", times.size(), " samples")
	return true


func sample():
	var args := OS.get_cmdline_user_args()
	if args.size() != 6 or args[3] not in ["cpu", "gpu"] or DisplayServer.get_name() == "headless":
		printerr("Use a renderer. Pass the GLB, helper, mode, cpu or gpu, times and output.")
		quit(2)
		return
	var ok := await _run(args)
	if view:
		view.free()
	if not ok:
		printerr("Could not read the complete clock.")
	quit(0 if ok else 1)
