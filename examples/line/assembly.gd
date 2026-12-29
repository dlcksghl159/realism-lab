# This node is in metres. Rotation phase comes from signed travel along the rail.
extends Node3D

const LOADS := ["Apples", "Milk", "Mail", "Logs", "Cider", "Coal", "Hay", "Flowers"]
const MM := 0.001
const ENGINE_RADIUS := 10.5
const WAGON_RADIUS := 6.0
const AMPLITUDE := 74.0

var engine: Node3D
var wagon: Node3D
var load_mesh: Node3D
var link: Node3D
var drive: AnimationPlayer
var wheels: AnimationPlayer
var original: StringName
var alternative: StringName
var compact := false
var retained := 0
var load_id := 0
var small := false
var optimized := false
var travel := 0.0
var joints := {}


func part(id: String) -> Node3D:
	var resource := load("res://models/" + id + ".glb") as PackedScene
	var mesh := resource.instantiate() as Node3D
	add_child(mesh)
	for node: MeshInstance3D in mesh.find_children("*", "MeshInstance3D", true, false):
		for i in node.mesh.get_surface_count():
			var m := node.get_active_material(i).duplicate() as StandardMaterial3D
			# All data rows in the ORM image are separate materials. Never average rows.
			m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR
			m.ao_light_affect = 0.31
			if id == "stand":
				var timber := ShaderMaterial.new()
				timber.shader = preload("res://wood.gdshader")
				timber.set_shader_parameter("finish", m.metallic_texture)
				node.set_surface_override_material(i, timber)
				continue
			if m.emission_enabled:
				m.emission_energy_multiplier = 3.0
			node.set_surface_override_material(i, m)
	return mesh


func setup() -> void:
	part("stand")
	link = part("link")
	change_tier(false)


func suffix() -> String:
	return "-small" if small else ""


func change_tier(reduced: bool) -> void:
	small = reduced
	if engine:
		engine.free()
		wagon.free()
	engine = part("engine" + suffix())
	wagon = part("wagon" + suffix())
	drive = engine.find_child("AnimationPlayer", true, false) as AnimationPlayer
	wheels = wagon.find_child("AnimationPlayer", true, false) as AnimationPlayer
	original = drive.get_animation_list()[-1]
	# Run the optimizer on a separate animation. Never change the imported animation library.
	var preview := drive.get_animation(original).duplicate() as Animation
	preview.optimize()
	var local := AnimationLibrary.new()
	local.add_animation("Short", preview)
	# Keep the 60 Hz import. This optional edit is only for these constant-speed wheels.
	var review := {}
	var take := preload("res://contacts.gd").trial(drive.get_animation(original), "Both", review)
	retained = 0
	for j in take.get_track_count():
		retained += take.track_get_key_count(j)
	local.add_animation("Pinned", take)
	drive.add_animation_library("Test", local)
	alternative = &"Test/Short"
	joints.clear()
	for side in ["f", "n"]:
		for body in ["slide", "shaft", "twin", "main", "tyre"]:
			var key: String = body + side
			if body == "tyre":
				key += "1"
			joints[key] = engine.find_child(key, true, false)
	wheels.speed_scale = 0
	wheels.play(wheels.get_animation_list()[-1])
	drive.speed_scale = 0
	select_clip(optimized, compact)
	cargo(load_id)


func select_clip(shorter: bool, pinned := false) -> void:
	compact = pinned
	optimized = shorter and not pinned
	drive.play(&"Test/Pinned" if compact else (alternative if shorter else original))
	pose(travel)


func cargo(i: int) -> void:
	load_id = posmod(i, LOADS.size())
	if load_mesh:
		load_mesh.free()
	load_mesh = part(LOADS[load_id].to_lower() + suffix())
	pose(travel)


func pose(mm: float) -> void:
	travel = mm
	engine.position.x = (-41.5 - mm) * MM
	wagon.position.x = (41.5 - mm) * MM
	link.position = Vector3(5.5 - mm, 11.85, 0) * MM
	if load_mesh:
		load_mesh.position = wagon.position
	drive.seek(fposmod(mm / (TAU * ENGINE_RADIUS), 1.0), true, true)
	wheels.seek(fposmod(mm / (TAU * WAGON_RADIUS), 1.0), true, true)


func point(body: String, x: float) -> Vector2:
	var item: Node3D = joints[body]
	var p := item.transform * Vector3(x * MM, 0, 0)
	return Vector2(p.x, p.y) / MM


func piston_error(side: String) -> float:
	# One end of the model shaft finishes 0.96 mm before the centre of the crosshead.
	return point("slide" + side, -.96).distance_to(point("shaft" + side, 1.0))


func pin_error(side: String) -> float:
	return point("main" + side, 24.25).distance_to(point("tyre" + side + "1", 4.15))
