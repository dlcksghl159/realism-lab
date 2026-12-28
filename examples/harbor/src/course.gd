extends Node3D
## Everything on a given deck belongs to the same physics body.
## Local marker and spawn positions follow the actual support pose.

const Motor = preload("res://deck_motor.gd")
const ORIGINS := [Vector3(0,0,6), Vector3(0,0,-1.96), Vector3(0,0,-9.15), Vector3(-.5,0,-18)]
const SLOTS := [Vector3(1.716,0,0), Vector3(0,0,1.597), Vector3(.504,0,.879)]
const STARTS := [Vector3(0,.026,.86), Vector3(-.19,.026,.36), Vector3(1.79,.026,.67)]
const FERRY_RATE := 0.73
const CRANE_RATE := 0.54

var surfaces: Array[PhysicsBody3D] = []
var wharf: ShaderMaterial
var cell: Node3D
var housing: ShaderMaterial
var clock := 0.0
var current_speed := 0.0
var beacon := Vector3(-.006,6.91,-19.49)


func hardware(asset: PackedScene, parent: Node3D) -> Node3D:
	var root := asset.instantiate() as Node3D
	parent.add_child(root)
	for obj in root.find_children("*", "MeshInstance3D", true, false):
		obj.material_override = wharf
	return root


func mount(index: int, asset: PackedScene) -> PhysicsBody3D:
	var base: PhysicsBody3D
	if index == 1 or index == 2:
		base = AnimatableBody3D.new()
	else:
		base = StaticBody3D.new()
	base.name = ["Pier", "Tender", "Rotor", "Beacon"][index]
	base.position = ORIGINS[index]
	if index == 1:
		base.position.x = -2.55
	if index == 2:
		base.rotation.y = -1.263
	base.collision_mask = 0
	add_child(base)
	hardware(asset,base)
	surfaces.append(base)
	return base


func shape(body: PhysicsBody3D, at: Vector3, data: Shape3D) -> void:
	var collider := CollisionShape3D.new()
	collider.position = at
	collider.shape = data
	body.add_child(collider)


func box(body: PhysicsBody3D, x: float, z: float, w: float, d: float, top: float, low := 0.) -> void:
	var data := BoxShape3D.new()
	data.size = Vector3(w, top-low, d)
	shape(body, Vector3(x,(low+top)*.5,z), data)


func cylinder(body: PhysicsBody3D, x: float, z: float, r: float, top: float, low := 0.) -> void:
	var data := CylinderShape3D.new()
	data.radius = r
	data.height = top-low
	shape(body, Vector3(x,(low+top)*.5,z), data)


func quay(body: PhysicsBody3D, x: float, z: float, front: float) -> void:
	box(body,0,0,x*2,z*2,.022,-1.47)
	for side in [-1.0,1.0]:
		box(body,(x-.174)*side,0,.101,2*z-1.04,1.02)
		box(body,(x-1.036)*side,(z-.574)*front,.976,.33,.446)
		box(body,(x-2.044)*side,(z-.574)*front,.61,.18,.223)


func cabinet(index: int) -> void:
	var pos: Vector3 = SLOTS[index]
	box(surfaces[index+1],pos.x,pos.z,.74,.57,1.046)


func _ready() -> void:
	wharf = ShaderMaterial.new()
	wharf.shader = preload("res://shaders/wharf.gdshader")
	wharf.set_shader_parameter("letters",preload("res://art/type.png"))
	wharf.set_shader_parameter("pigments",preload("res://art/pigment.webp"))
	wharf.set_shader_parameter("slopes",preload("res://art/slopes.png"))
	var pier := mount(0,preload("res://art/Launch.glb"))
	quay(pier,4.8,4.2,-1)
	box(pier,3.887,-1.87,1.18,.14,2.089)
	for side in [-1.,1.]:
		box(pier,side*3.287,3.912,2.285,.093,.96)
		box(pier,-3.537,.994+.937*side,1.45,1.59,1.)
		box(pier,-3.399,.994+.879*side,1.08,1.103,1.736,.987)
		cylinder(pier,side*4.103,-.098+side*1.579,.156,4.826)
	box(pier,4.198,-.393,.151,.665,1.043)
	var ferry := mount(1,preload("res://art/Tender.glb"))
	box(ferry,0,0,8.45,3.72,.022,-1.362)
	box(ferry,-2.898,0,2.062,2.665,2.34)
	box(ferry,-2.898,0,2.193,2.903,2.32,2.034)
	box(ferry,3.386,-.589,.924,.824,1.069)
	for side in [-1.,1.]:
		box(ferry,side*4.04,0,.095,3.416,.79)
		box(ferry,3.41,side*1.709,1.28,.092,.79)
	cabinet(0)
	cell = hardware(preload("res://art/Battery.glb"),ferry)
	# The carried cell sits between the camera and the chest. Keep its
	# material out of the foreground obstruction cutaway.
	housing = wharf.duplicate() as ShaderMaterial
	housing.set_shader_parameter("portable",true)
	for piece in cell.find_children("*","MeshInstance3D",true,false):
		piece.material_override = housing
	cell.position = SLOTS[0]+Vector3.UP*1.025
	var rotor := mount(2,preload("res://art/Rotor.glb"))
	cylinder(rotor,0,0,3.55,.022,-1.19)
	cylinder(rotor,0,0,.803,3.52)
	cylinder(rotor,0,0,.946,.231)
	box(rotor,.67,0,3.71,1.866,3.842,3.297)
	box(rotor,1.71,0,1.28,1.434,3.29,2.545)
	cabinet(1)
	var last := mount(3,preload("res://art/Beacon.glb"))
	quay(last,4.4,3.6,1)
	cylinder(last,.494,-1.49,1.73,.416)
	cylinder(last,.494,-1.49,1.408,5.55)
	cylinder(last,.494,-1.49,1.812,6.511,5.5)
	box(last,0,-3.407,8.04,.099,.992)
	box(last,-3.061,-2.096,1.18,1.732,1.026)
	box(last,-3.103,-2.338,.86,.887,1.772,1.017)
	box(last,3.279,-2.196,1.121,1.321,.974)
	for side in [-1.,1.]:
		cylinder(last,3.86*side,1.034,.161,4.83)
	cabinet(2)


func rewind() -> void:
	clock = 0.
	advance(0.)
	surfaces[1].reset_physics_interpolation()
	surfaces[2].reset_physics_interpolation()


func advance(dt: float) -> void:
	clock += dt
	surfaces[1].position.x = -2.55*cos(FERRY_RATE*clock)
	current_speed = 2.55*FERRY_RATE*sin(FERRY_RATE*clock)
	surfaces[2].rotation.y = fposmod(-1.263+CRANE_RATE*clock,TAU)


func port(index: int, displayed := false) -> Vector3:
	var body := surfaces[mini(index+1,3)]
	var at := body.get_global_transform_interpolated() if displayed else Motor.pose(body)
	return at * SLOTS[mini(index,2)]


func place(player: CharacterBody3D, index: int) -> void:
	player.global_position = Motor.pose(surfaces[index]) * STARTS[index]
	player.velocity = Vector3.ZERO


func carry_cell(chest: Node3D, stage: int) -> void:
	housing.set_shader_parameter("lit",stage>=2)
	if stage == 0 or stage == 3:
		var n := 1 if stage == 0 else 3
		if cell.get_parent() != surfaces[n]:
			cell.reparent(surfaces[n],false)
		cell.transform = Transform3D(Basis.IDENTITY,SLOTS[n-1]+Vector3.UP*1.025)
	else:
		if cell.get_parent() != chest:
			cell.reparent(chest,false)
		cell.transform = Transform3D(Basis.IDENTITY.scaled(Vector3.ONE*.68),Vector3(0,-.16,.33))
	cell.reset_physics_interpolation()
