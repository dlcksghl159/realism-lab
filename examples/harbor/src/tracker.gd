extends Camera3D
## Follow the rendered subject. Change the boom length only for distant obstructions.
## Close geometry is cut away in the material to keep the contact patch visible.

const Crossing = preload("res://src/crossing.gd")
const REST := 6.05
const LIMIT := 4.29
const TILT := .299
var yaw := 0.0
var tilt := TILT
var goal := 0.0
var distance := REST
var range_limit := REST
var rise := 0.0
var settled := false
var simple := false
var reverse := false
var steer := Vector2.ZERO
var probe := PhysicsShapeQueryParameters3D.new()
var aim := Vector3.ZERO


func _ready() -> void:
	far = 3000.
	near = .1
	fov = 55.
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	var ball := SphereShape3D.new()
	ball.radius = .268
	probe.shape = ball
	probe.collision_mask = 1


func home(game: Crossing, snap := false) -> void:
	goal = 0.
	tilt = TILT
	if not snap and not game.here:
		var line := game.port.port(game.stage)-game.actor.global_position
		if line.z < -1.:
			goal = clampf(atan2(-line.x,-line.z),-.514,.514)
	if snap:
		yaw = goal
		rise = maxf(game.actor.global_position.y,0.)
		distance = REST
		range_limit = REST
		settled = false


func orbit(motion: Vector2) -> void:
	goal = wrapf(goal-motion.x,-PI,PI)
	tilt = clampf(tilt+motion.y*(-1. if reverse else 1.),.111,1.231)


func back() -> Vector3:
	return Vector3(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))


func stick(value: Vector2) -> Vector3:
	return Vector3(value.x,0,value.y).rotated(Vector3.UP,yaw)


func collision(game: Crossing, dt: float) -> void:
	var at := game.actor.global_position+Vector3.UP
	probe.transform = Transform3D(Basis.IDENTITY,at)
	probe.motion = back()*REST
	var hit := get_world_3d().direct_space_state.cast_motion(probe)
	var reach := REST if hit.is_empty() or hit[0] >= .999 else maxf(LIMIT,hit[0]*REST-.062)
	# Avoid zoom pulses under the moving counterweight.
	if reach > LIMIT and reach < REST and not simple:
		range_limit = minf(range_limit+dt*1.39,reach)
	else:
		range_limit = move_toward(range_limit,REST,dt*1.39)


func follow(game: Crossing, dt: float) -> void:
	dt = minf(dt,.08)
	yaw = wrapf(lerp_angle(yaw,goal,1.-exp(-24.*dt)),-PI,PI)
	distance = lerpf(distance,range_limit,1.-exp(-3.6*dt))
	var at := game.actor.get_global_transform_interpolated().origin
	var aspect := get_viewport().get_visible_rect().size.aspect()
	var portrait := 1.-smoothstep(.54,1.15,aspect)
	fov = 54.2+portrait*11.
	var height := maxf(at.y,-.09)
	rise = lerpf(rise,height,1.-exp(-9.6*dt)) if settled else height
	var look := Vector3.FORWARD.rotated(Vector3.UP,yaw)
	aim = Vector3(at.x,1.05+rise*.68,at.z)+look*(1.15+portrait*.34)
	aim += Vector3.RIGHT.rotated(Vector3.UP,yaw)*.497*(1.-portrait)
	position = aim+back()*(distance+portrait*.69)
	look_at(aim)
	settled = true
	game.port.wharf.set_shader_parameter("hero",at)

func finale(time: float) -> void:
	if simple:
		return
	var t := smoothstep(.03,1.63,time)
	var angle := .659+.233*(1.-exp(-maxf(0.,time-1.5)*.159))
	var target := Vector3(-3.75,4.10,-18.414)
	var eye := Vector3(11.95*sin(angle),4.15,-19.06+11.95*cos(angle))
	if get_viewport().get_visible_rect().size.aspect() < 1.14:
		target.x = -.3
		target.y = 3.38
		eye += Vector3(2.4,1.5,3.74)
	position = position.lerp(eye,t)
	fov = lerpf(fov,46.,t)
	look_at(aim.lerp(target,t))
