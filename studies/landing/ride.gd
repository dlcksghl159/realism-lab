extends SceneTree
## Measure CharacterBody3D on a moving support in a clean generated project.
## acquire.py supplies the backend and fixed tick rate. All coordinates are metres.

const MARKS := [Vector3.ZERO, Vector3(0.55, 0, 0), Vector3(-1.2, 0, 0.9), Vector3(1.44, 0, -1.92)]
const TRACKS := ["rest", "ferry", "turntable", "reverse", "bend"]
const MODES := ["built-in", "translation", "rigid", "double"]
const LEAVE := ["full", "upward", "none", "double"]
const WARMUP := 12
const GRAVITY := 9.8

var stream: FileAccess
var world: Node3D
var platform: AnimatableBody3D
var cases: Array[Dictionary] = []
var actors: Array[CharacterBody3D] = []
var ids: Array[String] = []
var trial: Dictionary
var previous: Transform3D
var engine_id := ""
var phase := 0
var rate := 0
var next_case := 0


func _initialize() -> void:
	rate = Engine.physics_ticks_per_second
	stream = FileAccess.open("res://trace.jsonl", FileAccess.WRITE)
	for enabled in [true, false]:
		for track in TRACKS:
			cases.append({"kind": "ride", "route": track, "sync": enabled})
	for x in [-2.25, 0.0, 2.25]:
		for y in [-1.75, 0.0, 1.5]:
			for launch in [3.5, 5.0, 6.5]:
				cases.append({"kind": "jump", "x": x, "y": y, "launch": launch, "sync": true})
	begin()


func attach_shape(owner: PhysicsBody3D, shape: Shape3D, offset: Vector3) -> void:
	var col := CollisionShape3D.new()
	col.shape = shape
	col.position = offset
	owner.add_child(col)


func rider(start: Vector3, mode: String) -> void:
	var body := CharacterBody3D.new()
	body.position = start + Vector3.UP * 0.003
	body.floor_snap_length = 0.18
	# Each rider sees only the common platform. They never support each other.
	body.collision_layer = 0
	body.collision_mask = 1
	if mode in ["rigid", "translation"]:
		body.platform_floor_layers = 0
	if mode == "upward":
		body.platform_on_leave = CharacterBody3D.PLATFORM_ON_LEAVE_ADD_UPWARD_VELOCITY
	elif mode == "none":
		body.platform_on_leave = CharacterBody3D.PLATFORM_ON_LEAVE_DO_NOTHING
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.35
	capsule.height = 1.8
	attach_shape(body, capsule, Vector3.UP * 0.9)
	world.add_child(body)
	actors.append(body)
	ids.append(mode)


func begin() -> void:
	actors.clear()
	ids.clear()
	phase = -WARMUP
	trial = cases[next_case]
	next_case += 1
	world = Node3D.new()
	root.add_child(world)
	platform = AnimatableBody3D.new()
	platform.sync_to_physics = trial.sync
	platform.collision_layer = 1
	platform.collision_mask = 0
	var box := BoxShape3D.new()
	box.size = Vector3(20, 0.3, 20)
	attach_shape(platform, box, Vector3.DOWN * 0.15)
	world.add_child(platform)
	previous = Transform3D.IDENTITY
	if trial.kind == "ride":
		for mark in MARKS:
			for mode in MODES:
				rider(mark, mode)
	else:
		for mode in LEAVE:
			rider(Vector3.ZERO, mode)
	stream.store_line(JSON.stringify(trial))


func motion(t: float) -> Transform3D:
	var at := Vector3.ZERO
	var yaw := 0.0
	if trial.kind == "jump":
		at = Vector3(trial.x * t, trial.y * t, 0)
	else:
		match trial.route:
			"ferry":
				at = Vector3(1.7 * t, 0, -0.8 * t)
			"turntable":
				yaw = 1.125 * t
			"reverse":
				yaw = 0.87 * sin(2.2 * t)
			"bend":
				at = Vector3(1.63 * sin(1.17 * t), 0, 1.14 * (cos(1.17 * t) - 1))
				yaw = -0.81 * t + 0.35 * sin(2.1 * t)
	return Transform3D(Basis(Vector3.UP, yaw), at)


func stand(body: CharacterBody3D, mode: String, now: Transform3D, dt: float) -> void:
	var shift := Vector3.ZERO
	if body.is_on_floor():
		if mode == "translation":
			shift = now.origin - previous.origin
		elif mode in ["rigid", "double"]:
			var mark := previous.affine_inverse() * body.global_position
			shift = now * mark - body.global_position
	var vy := 0.0 if body.is_on_floor() else body.velocity.y
	body.velocity = Vector3(shift.x / dt, vy - GRAVITY * dt, shift.z / dt)


func launch(body: CharacterBody3D, mode: String, dt: float) -> void:
	if body.is_on_floor():
		body.velocity = Vector3.ZERO
	if phase == rate / 2:
		body.velocity = Vector3.UP * float(trial.launch)
		if mode == "double":
			body.velocity += body.get_platform_velocity()
	else:
		body.velocity.y -= GRAVITY * dt


func save_support(row: Array, pose: Transform3D) -> void:
	# The basis rotates only about Y. Record cos(yaw) and sin(yaw).
	var p := pose.origin
	row.append_array([p.x, p.y, p.z, pose.basis.x.x, pose.basis.z.x])


func _physics_process(dt: float) -> bool:
	if absf(dt * rate - 1.0) > 1e-6:
		printerr("Wrong physics delta")
		quit(2)
		return false
	if phase >= 0:
		platform.transform = motion((phase + 1.0) / rate)
	var rid := platform.get_rid()
	var now: Transform3D = PhysicsServer3D.body_get_state(rid, PhysicsServer3D.BODY_STATE_TRANSFORM)
	if engine_id.is_empty() and phase == -1:
		engine_id = PhysicsServer3D.body_get_direct_state(rid).get_class()
		print(engine_id, " at ", rate, " Hz")
	var row := [phase]
	save_support(row, now)
	save_support(row, platform.global_transform)
	for i in actors.size():
		var actor := actors[i]
		if trial.kind == "ride":
			stand(actor, ids[i], now, dt)
		else:
			launch(actor, ids[i], dt)
		actor.move_and_slide()
		var p := actor.global_position
		var v := actor.velocity
		row.append_array([p.x, p.y, p.z, v.x, v.y, v.z, int(actor.is_on_floor())])
	stream.store_line(JSON.stringify(row, "", false, true))
	previous = now
	phase += 1
	if phase == 3 * rate:
		world.queue_free()
		if next_case < cases.size():
			begin()
		else:
			stream.store_line(JSON.stringify({"state": engine_id, "rate": rate, "version": Engine.get_version_info()}))
			stream.close()
			quit(0)
	return false
