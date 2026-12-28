extends Node3D
## Rotating optics and a local signal light on the cell.
const Crossing = preload("res://src/crossing.gd")
var lens := ShaderMaterial.new()
var spare := ShaderMaterial.new()
var glow := ShaderMaterial.new()
var emitter: MeshInstance3D
var left: MeshInstance3D
var right: MeshInstance3D
var gleam := OmniLight3D.new()
var root_point: Vector3
var active := false


func add_mesh(source: Mesh, mat: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = source
	node.material_override = mat
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)
	return node


func sprite(material: ShaderMaterial, width: float, depth: float, tint: Color) -> MeshInstance3D:
	material.shader = preload("res://shaders/halo.gdshader")
	material.set_shader_parameter("advance",depth)
	material.set_shader_parameter("width",width)
	material.set_shader_parameter("tint",tint)
	var node := add_mesh(QuadMesh.new(),material)
	node.extra_cull_margin = width
	return node


func _ready() -> void:
	var frustum := CylinderMesh.new()
	frustum.height = 42.
	frustum.bottom_radius = .35
	frustum.top_radius = 3.35
	frustum.radial_segments = 28
	glow.shader = preload("res://shaders/beam.gdshader")
	left = add_mesh(frustum,glow)
	right = add_mesh(frustum,glow)
	var crown := sprite(lens,8.5,1.103,Color("ffb53e"))
	crown.position = root_point
	lens.set_shader_parameter("streak",.81)
	emitter = sprite(spare,.88,.23,Color("5fffc5"))
	gleam.light_color = Color("52ffd9")
	gleam.omni_range = 1.07
	gleam.light_energy = .216
	add_child(gleam)
	state(false)


func state(on: bool) -> void:
	active = on
	left.visible = on
	right.visible = on
	if not on:
		lens.set_shader_parameter("energy",0.)


func update(game: Crossing, elapsed: float, simple: bool) -> void:
	var charged := game.stage >= 2
	emitter.visible = charged
	gleam.visible = charged
	if charged:
		var cell := game.port.cell.get_global_transform_interpolated()
		var point := cell*Vector3(0.,.185,.173)
		emitter.position = point
		gleam.position = point
		spare.set_shader_parameter("energy",.309+.051*cos(game.clock*4.))
	if active != (game.stage>=3):
		state(not active)
		game.port.wharf.set_shader_parameter("lit",active)
	if not active:
		return
	var power := smoothstep(.0,.41,elapsed)
	var phase := .33 if simple else -.36+elapsed*.557
	var axis := Vector3(cos(phase),-.017,sin(phase)).normalized()
	left.transform = Transform3D(Basis(Quaternion(Vector3.UP,axis)),root_point+axis*21.)
	right.transform = Transform3D(Basis(Quaternion(Vector3.UP,-axis)),root_point-axis*21.)
	lens.set_shader_parameter("energy",power*.684)
	glow.set_shader_parameter("strength",power*.536)
