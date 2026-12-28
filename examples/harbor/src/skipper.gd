extends RefCounted
## Animates the original 19-joint humanoid. Skeleton rest bases are identity.
## Work in the character frame, then write local bone transforms once per tick.

const Foot = preload("res://src/foot.gd")
const MODEL = preload("res://art/Skipper.glb")
const THIGH := 0.414
const SHIN := 0.420
const LIMIT := THIGH + SHIN - 0.003
const POLE := Vector3.FORWARD

var view: Node3D
var skeleton: Skeleton3D
var mesh: MeshInstance3D
var joints := {}
var feet: Array[Foot] = [Foot.new(-1.0), Foot.new(1.0)]
var playback := Foot.Mode.DECK
var cycle := 0.0
var elapsed := 0.0
var air := 0.0
var moving := 0.0
var pace := 0.0
var height := 0.93
var impact := 0.0
var turning := 0.0
var previous_id := -1
var was_grounded := false
var reach := 0.0
var pelvis := Transform3D.IDENTITY


func _init(parent: Node3D) -> void:
	view = MODEL.instantiate()
	parent.add_child(view)
	skeleton = view.find_children("*", "Skeleton3D", true, false).front() as Skeleton3D
	mesh = skeleton.find_children("*", "MeshInstance3D", true, false).front() as MeshInstance3D
	mesh.extra_cull_margin = 0.8
	for i in skeleton.get_bone_count():
		joints[skeleton.get_bone_name(i)] = i


func forget() -> void:
	for f in feet:
		f.anchored = false
		f.planted = false
	previous_id = -1


func joint(name: String) -> Transform3D:
	return skeleton.get_bone_global_pose(joints[name])


func rotate(name: String, q: Quaternion) -> void:
	skeleton.set_bone_pose_rotation(joints[name], q.normalized())


func bend(name: String, x: float, y: float, z: float) -> void:
	rotate(name, Quaternion.from_euler(Vector3(x, y, z)))


func hip(f: Foot) -> Vector3:
	return pelvis * Vector3(f.side * 0.108, 0, 0)


func leg(f: Foot, prefix: String) -> void:
	var start := hip(f)
	var line := f.ankle - start
	var d := clampf(line.length(), 0.055, LIMIT)
	f.limited = absf(line.length() - d) > 0.00001
	var direction := line.normalized()
	var pole := POLE + Vector3.RIGHT * f.side * 0.083
	var forward := pole.slide(direction).normalized()
	var along := (THIGH * THIGH + d * d - SHIN * SHIN) / (2.0 * d)
	var offset := sqrt(maxf(0.0, THIGH * THIGH - along * along))
	var knee := start + along * direction + offset * forward
	var target := start + d * direction
	var upper := Quaternion(Vector3.DOWN, (knee - start).normalized())
	var lower := Quaternion(Vector3.DOWN, (target - knee).normalized())
	rotate(prefix + "Thigh", pelvis.basis.get_rotation_quaternion().inverse() * upper)
	rotate(prefix + "Calf", upper.inverse() * lower)
	rotate(prefix + "Boot", lower.inverse() * f.basis.get_rotation_quaternion())
	bend(prefix + "Toe", f.toe, 0.0, 0.0)

func arms(f: Foot, prefix: String, run: float) -> void:
	var sign_x := f.side
	var pump := f.swing * (0.43 + run * 0.3) - 0.21 - run * 0.26
	var flex := 0.37 + 0.61 * run + 0.2 * f.swing
	var spread := 0.102 + 0.059 * moving + 0.17 * air + absf(turning) * 0.072
	pump = lerpf(pump, -0.48 - sign_x * 0.56, air)
	if f.side > 0:
		pump = lerpf(pump, 0.83, reach)
		flex = lerpf(flex, 0.9, reach)
	bend(prefix + "Arm", pump, sign_x * 0.08, sign_x * spread)
	bend(prefix + "Forearm", flex, 0.0, -sign_x * (0.18 + 0.097 * run))
	bend(prefix + "Palm", -0.06, -sign_x * 0.21, 0.04 * sign_x)


func animate(
	dt: float, speed: float, ground: bool, support_id: int, deck: Transform3D,
	vertical := 0.0, steer := 0.0, action := false, replay := false
) -> void:
	if previous_id != support_id or not ground:
		for f in feet:
			f.anchored = false
	previous_id = support_id
	if not was_grounded and ground and elapsed > 0.0:
		impact = 1.0
	was_grounded = ground
	var delta := 1.0 - exp(-12.0 * dt)
	elapsed += dt
	impact *= exp(-10.0 * dt)
	air = move_toward(air, 0.0 if ground else 1.0, dt * 8.2)
	turning = lerpf(turning, clampf(steer, -1.0, 1.0), delta)
	reach = move_toward(reach, float(action), 4.2 * dt)
	pace = speed if replay else lerpf(pace, speed, 1.0 - exp(-17.5 * dt))
	moving = 1.0 if replay else move_toward(moving, smoothstep(0.045, 0.65, pace), dt * 7.0)
	var rate := clampf(0.655 + pace * 0.294, 0.79, 1.97)
	var stance := clampf(0.675 - pace * 0.095, 0.322, 0.61)
	cycle = fposmod(cycle + dt * rate * moving * (1.0 - air * 0.75), 1.0)
	var run := smoothstep(1.4, 4.2, pace)
	var frame := view.global_transform
	if playback == Foot.Mode.DECK:
		frame = deck.affine_inverse() * view.global_transform
	for f in feet:
		f.target(playback, cycle, pace, rate, stance, moving, air, vertical, ground and support_id > 0, frame)
	var sway := cos(TAU * (cycle - 0.5 * stance)) * moving * (1.0 - air)
	var breathing := sin(elapsed * 2.87)
	var twist := feet[0].swing * 0.13 * (1.0 - air)
	var bounce := cos(2.0 * TAU * (cycle - 0.5 * stance)) * moving
	var hips := Basis.from_euler(Vector3(-0.028 * run, twist, -0.037 * sway))
	pelvis = Transform3D(hips, Vector3(-0.022 * sway, 0, 0.009))
	var desired := 0.929 - moving * (0.023 + 0.032 * run) + bounce * (0.022 + 0.019 * run)
	desired += 0.003 * breathing * (1.0 - moving) - 0.103 * impact
	for f in feet:
		var goal := f.ankle - hip(f)
		var cap := sqrt(maxf(0.0, LIMIT * LIMIT - goal.x * goal.x - goal.z * goal.z))
		desired = minf(desired, goal.y + cap)
	height = clampf(desired, 0.758, 0.94)
	pelvis.origin.y = height
	skeleton.set_bone_pose(joints["Pelvis"], pelvis)
	leg(feet[0], "L")
	leg(feet[1], "R")
	var lean := -0.032 - moving * 0.087 - run * 0.084 - 0.135 * impact
	bend("Spine", lean, -twist * 1.15, 0.043 * sway + 0.093 * turning)
	bend("Chest", 0.024 + breathing * 0.012, -0.72 * twist, 0.024 * turning)
	bend("Neck", 0.026 - lean * 0.33, twist * 0.44 + 0.22 * turning, -0.067 * turning)
	bend("Head", 0.034 - 0.43 * lean - 0.044 * impact, 0.25 * twist, -0.046 * turning)
	arms(feet[0], "L", run)
	arms(feet[1], "R", run)
