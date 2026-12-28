extends Node3D
## A secondary landmark at the head of the channel.
const STATION = preload("res://art/Station.glb")
const BOAT = preload("res://art/Lifeboat.glb")
const MARKER = preload("res://art/Can.glb")
const ANCHOR := Vector3(-49.,0.,-72.)
const YAW := .586
const SWELL := [
	Vector4(.93,.37,5.63,.054), Vector4(.75,-.661,3.68,.027),
	Vector4(-.33,.944,7.64,.041), Vector4(.992,.126,13.74,.059)
]
const PHASE := [1.5,.4,5.1,3.2]
const CHANNEL := [
	Vector3(-10.47,-1.1,-11.63), Vector3(-20.16,-1.1,-24.56),
	Vector3(11.92,-1.1,-15.8), Vector3(20.16,-1.1,9.97),
	Vector3(-16.52,-1.1,12.14)
]

var launch: Node3D
var cans: Array[Node3D] = []
var yard: Node3D
var material: ShaderMaterial


func place(asset: PackedScene, base: Vector3, yaw := 0.) -> Node3D:
	var root := asset.instantiate() as Node3D
	add_child(root)
	root.position = base
	root.rotation.y = yaw
	root.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	for part in root.find_children("*","MeshInstance3D",true,false):
		part.material_override = material
		if asset != MARKER:
			part.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return root


func populate(finish: ShaderMaterial) -> void:
	material = finish.duplicate()
	material.set_shader_parameter("hinterland",true)
	yard = place(STATION,ANCHOR,YAW)
	launch = place(BOAT,ANCHOR+Vector3(0.,-1.1,20.).rotated(Vector3.UP,YAW),YAW)
	for location in CHANNEL:
		cans.append(place(MARKER,location))
	update(0.)


static func surface(at: Vector3, time: float) -> Transform3D:
	# The water mesh is centred at world Z = -4. Match its displacement
	# in rest coordinates. Damp the tilt for the mass below the float.
	var uv := Vector2(at.x,at.z+4.)
	var falloff := 1.-smoothstep(27.,65.,uv.length())
	var slope := Vector2.ZERO
	var p := at
	for i in SWELL.size():
		var a: Vector4 = SWELL[i]
		var axis := Vector2(a.x,a.y)
		var k := TAU / a.z
		var w: float = k*axis.dot(uv)-time*sqrt(k*9.81)+PHASE[i]
		var side := a.w*falloff*cos(w)
		p += Vector3(a.x*.39*side,a.w*falloff*sin(w),a.y*.39*side)
		slope += k*axis*side
	return Transform3D(Basis.from_euler(Vector3(slope.y*.77,0.,-.77*slope.x)),p)


func centres() -> PackedVector2Array:
	var points := PackedVector2Array()
	for can in cans:
		points.append(Vector2(can.position.x,can.position.z))
	return points


func update(time: float) -> void:
	for i in cans.size():
		cans[i].transform = surface(CHANNEL[i],time)
	launch.position.y = -1.1+.03*sin(2.193*time)
	launch.rotation = Vector3(.015*sin(1.84*time+.38),YAW,.057*sin(1.311*time))
