extends CharacterBody3D
## Read inputs once per tick. Keep the motor independent of art and keys.

const Motor = preload("res://deck_motor.gd")
const Actor = preload("res://src/skipper.gd")
const RUN := 4.79
const WALK := 1.86
const GRAVITY := 14.1
const JUMP := 6.15
const GRACE := .105
const BUFFER := .135

var rig: Actor
var motor: Motor
var pack: BoneAttachment3D
var speed := Vector3.ZERO
var inherited := Vector3.ZERO
var grace := 0.0
var queued := 0.0
var action := 0.0
var facing := 0.0
var desired := 0.0
var lifted := false
var footfall := false
var first := true


func _ready() -> void:
	floor_snap_length = .065
	safe_margin = .001
	floor_stop_on_slope = true
	floor_max_angle = deg_to_rad(46.)
	collision_layer = 2
	collision_mask = 1
	var base := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = .293
	capsule.height = 1.81
	base.position.y = capsule.height*.5
	base.shape = capsule
	add_child(base)
	motor = Motor.new(self)
	rig = Actor.new(self)
	var suit := ShaderMaterial.new()
	suit.shader = preload("res://shaders/oilskin.gdshader")
	rig.mesh.material_override = suit
	pack = BoneAttachment3D.new()
	pack.bone_name = "Chest"
	rig.skeleton.add_child(pack)


func warp(yaw: float) -> void:
	motor.reset()
	speed = Vector3.ZERO
	inherited = Vector3.ZERO
	grace = 0.
	queued = 0.
	action = 0.
	facing = yaw
	desired = yaw
	first = true
	rig.forget()
	rig.impact = 0.
	rig.air = 0.
	rig.moving = 0.
	rig.pace = 0.
	rig.reach = 0.
	rig.turning = 0.
	rig.was_grounded = true
	rig.view.rotation.y = yaw
	rig.animate(0.,0.,true,0,Transform3D.IDENTITY)
	reset_physics_interpolation()


static func horizontal(v: Vector3) -> Vector3:
	return Vector3(v.x,0,v.z)


func interact(at: Vector3) -> void:
	var line := at-global_position
	desired = atan2(-line.x,-line.z)
	action = .401


func step(dt: float, direction: Vector3, walk: bool, jump: bool) -> void:
	var riding := is_instance_valid(motor.support) and is_on_floor() and not first
	var drive := direction * (WALK if walk else RUN)
	var steering := direction.length_squared() > .001
	var turn := 0.0
	if riding:
		grace = GRACE
		var deck_turn := angle_difference(motor.previous.basis.get_euler().y,Motor.pose(motor.support).basis.get_euler().y)
		facing += deck_turn
		desired += deck_turn
	queued = BUFFER if jump else maxf(0.,queued-dt)
	lifted = queued > 0. and grace > 0.
	if lifted:
		queued = 0.
		grace = 0.
	grace = maxf(0.,grace-dt)
	action = maxf(0.,action-dt)
	var kick := JUMP if lifted else 0.
	if riding:
		var accel := 28.3 if steering else 39.2
		speed = speed.move_toward(drive,accel*dt)
	elif not first:
		# Keep the inherited velocity on the first air tick. A new direction
		# can correct the jump. Releasing the stick gives lighter braking.
		inherited = inherited.move_toward(Vector3.ZERO,dt*1.28)
		var air := horizontal(velocity)
		air = air.move_toward(drive+inherited,dt*(11.85 if steering else 4.16))
		velocity.x = air.x
		velocity.z = air.z
		if lifted:
			velocity.y = JUMP+GRAVITY*dt
	motor.step(dt,speed,kick,GRAVITY)
	if motor.departed:
		inherited = motor.carry/dt
	if motor.landed or first:
		speed = horizontal(velocity).limit_length(RUN) if not first else Vector3.ZERO
		inherited = Vector3.ZERO
	first = false
	if steering and action <= .0:
		desired = atan2(-direction.x,-direction.z)
	turn = clampf(angle_difference(facing,desired),-dt*10.8,dt*10.8)
	facing = wrapf(facing+turn,-PI,PI)
	desired = wrapf(desired,-PI,PI)
	rig.view.rotation.y = facing
	var relative := horizontal(motor.relative)
	var on_deck := is_instance_valid(motor.support)
	# Re-anchor during a pivot, so the knee cannot wind around a planted foot.
	if absf(turn) > dt*3.2:
		rig.forget()
	var id := 0 if not on_deck else motor.support.get_instance_id()
	var phase := int(floor(rig.cycle*2.0))
	rig.animate(dt,relative.length(),is_on_floor(),id,motor.previous,velocity.y,turn/(dt*8.),action>0.)
	footfall = on_deck and rig.pace > .5 and phase != int(floor(rig.cycle*2.0))


func sole(prefix: String) -> Vector4:
	var boot := rig.skeleton.global_transform * rig.joint(prefix+"Boot")
	var p := boot * Vector3(0,-.111,-.036)
	return Vector4(p.x,p.y,p.z,boot.basis.get_euler().y)


func contact(mat: ShaderMaterial) -> void:
	mat.set_shader_parameter("centre",global_position)
	mat.set_shader_parameter("left_boot",sole("L"))
	mat.set_shader_parameter("right_boot",sole("R"))
