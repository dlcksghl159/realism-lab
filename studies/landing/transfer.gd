extends SceneTree
## Load the same motor used by the sample and compare to engine carry.
const Motor = preload("res://deck_motor.gd")
const SCENES := ["walk", "wall", "east", "west", "edge", "tangent"]
const WARMUP := 12
const GRAVITY := 9.8

var rate := 0
var stream: FileAccess
var scene_index := 0
var scene := ""
var tick := 0
var world: Node3D
var a: AnimatableBody3D
var b: AnimatableBody3D
var base: StaticBody3D
var methods: Array[String]
var riders: Array[CharacterBody3D] = []
var drivers: Array[Motor] = []
var backend := ""


func _initialize() -> void:
	rate = Engine.physics_ticks_per_second
	stream = FileAccess.open("res://trace.jsonl", FileAccess.WRITE)
	begin()


func shape(parent: PhysicsBody3D, geom: Shape3D, offset: Vector3) -> void:
	var child := CollisionShape3D.new()
	child.position = offset
	child.shape = geom
	parent.add_child(child)


func box(actor: PhysicsBody3D, size: Vector3, at: Vector3) -> void:
	var block := BoxShape3D.new()
	block.size = size
	shape(actor, block, Vector3.DOWN * size.y * 0.5)
	actor.position = at
	actor.collision_layer = 1
	actor.collision_mask = 0
	world.add_child(actor)


func deck(x: float, width: float) -> AnimatableBody3D:
	var platform := AnimatableBody3D.new()
	platform.sync_to_physics = true
	box(platform, Vector3(width, 0.3, 20), Vector3.RIGHT * x)
	return platform


func begin() -> void:
	scene = SCENES[scene_index]
	scene_index += 1
	tick = -WARMUP
	world = Node3D.new()
	root.add_child(world)
	b = null
	base = null
	a = deck(0.0, 4.5 if scene in ["east", "west", "edge"] else 20.0)
	methods = ["engine", "incremental"]
	var start := Vector3.ZERO
	match scene:
		"walk":
			start = Vector3.RIGHT * 1.6
		"wall":
			box(StaticBody3D.new(), Vector3(0.4, 3, 10), Vector3(1.7, 3, 0))
			methods.append("anchor")
		"east", "west":
			b = deck(5.5, 4.5)
			if scene == "west":
				start = Vector3.RIGHT * 5.5
			methods.append("strip")
		"edge":
			base = StaticBody3D.new()
			box(base, Vector3(20, 0.3, 20), Vector3.DOWN * 1.5)
			methods.append("strip")
		"tangent":
			start = Vector3.RIGHT * 2.4
			methods.append("strip")
	riders.clear()
	drivers.clear()
	for method in methods:
		var actor := CharacterBody3D.new()
		actor.collision_layer = 0
		actor.collision_mask = 1
		actor.position = start + Vector3.UP * 0.003
		actor.floor_snap_length = 0.18
		var capsule := CapsuleShape3D.new()
		capsule.height = 1.8
		capsule.radius = 0.35
		shape(actor, capsule, Vector3.UP * 0.9)
		world.add_child(actor)
		riders.append(actor)
		drivers.append(null if method == "engine" else Motor.new(actor))
	stream.store_line(JSON.stringify({"scene": scene, "methods": methods}))


func submit(t: float) -> void:
	match scene:
		"walk", "tangent":
			a.transform = Transform3D(Basis(Vector3.UP, 1.125 * t), Vector3.ZERO)
		"wall":
			a.position = Vector3.RIGHT * (1.6 * maxf(0, minf(t, 3.0 - t)))
		"east", "west", "edge":
			a.position = Vector3(0, 0, 1.25 * t)
			if b:
				b.position = Vector3(5.5, 0, -0.85 * t)


func command(now: Transform3D, dt: float) -> Vector3:
	if tick <= 0:
		return Vector3.ZERO
	var t := tick * dt
	match scene:
		"walk":
			var dz := 0.8 * (sin(2.2 * t) - sin(2.2 * (t - dt)))
			return now.basis * Vector3(0, 0, dz / dt)
		"east", "west":
			if tick == rate / 2:
				return Vector3(4.8 if scene == "east" else -4.8, 5.0, 0.0)
		"edge":
			return Vector3.RIGHT * 2.3
		"tangent":
			if tick == rate / 2:
				return Vector3.UP * 5.0
	return Vector3.ZERO


func move(i: int, desired: Vector3, dt: float) -> int:
	var actor := riders[i]
	var driver := drivers[i]
	var floor_body: PhysicsBody3D
	if driver:
		var walk := desired
		if methods[i] == "anchor":
			# Express the anchor command after accounting for this step's carry.
			if actor.is_on_floor() and driver.support == a:
				walk.x = (driver.previous.origin.x - actor.global_position.x) / dt
		elif scene == "edge" and driver.support == base:
			walk = Vector3.ZERO
		driver.step(dt, walk, desired.y)
		floor_body = driver.support
		if driver.departed and methods[i] == "strip":
			actor.velocity -= driver.carry / dt
	else:
		if actor.is_on_floor():
			actor.velocity = Vector3.ZERO if scene == "edge" and Motor.contact(actor) == base else desired
			if actor.velocity.y == 0:
				actor.velocity.y = -GRAVITY * dt
		else:
			actor.velocity.y -= GRAVITY * dt
		actor.move_and_slide()
		floor_body = Motor.contact(actor)
	if not floor_body:
		return 0
	if floor_body == a:
		return 1
	if floor_body == b:
		return 2
	if floor_body == base:
		return 3
	return 4


func _physics_process(dt: float) -> bool:
	if absf(dt * rate - 1.0) > 1e-6:
		quit(2)
		return false
	if tick >= 0:
		submit((tick + 1.0) / rate)
	if backend.is_empty() and tick == -1:
		backend = PhysicsServer3D.body_get_direct_state(a.get_rid()).get_class()
	var now := Motor.pose(a)
	var row := [tick, now.origin.x, now.origin.z, now.basis.x.x, now.basis.z.x, Motor.pose(b).origin.z if b else 0.0]
	var desired := command(now, dt)
	for i in riders.size():
		var tag := move(i, desired, dt)
		var p := riders[i].global_position
		var v := riders[i].velocity
		row.append_array([p.x, p.y, p.z, v.x, v.y, v.z, int(riders[i].is_on_floor()), tag])
	stream.store_line(JSON.stringify(row, "", false, true))
	tick += 1
	if tick >= 7 * rate / 2:
		world.queue_free()
		if scene_index < SCENES.size():
			begin()
		else:
			stream.store_line(JSON.stringify({"state": backend, "rate": rate, "version": Engine.get_version_info()}))
			stream.close()
			quit(0)
	return false
