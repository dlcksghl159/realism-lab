extends SceneTree
## One world per physics backend and rate. Characters share the same fixed
## navigation region but can only collide with the case.

const Track := preload("res://track_xz.gd")
const MODES := ["idle", "track", "search", "investigate"]
const EMPTY := 99999
const SPEED := 2.5
var stage: Node3D
var nav: RID
var wall: StaticBody3D
var log_file: FileAccess
var rate := 0
var tick := -12
var guards := []


func shape(body: PhysicsBody3D, geom: Shape3D, y: float) -> void:
	var collider := CollisionShape3D.new()
	collider.shape = geom
	collider.position.y = y
	body.add_child(collider)
	stage.add_child(body)


func build() -> void:
	stage = Node3D.new()
	root.add_child(stage)
	wall = StaticBody3D.new()
	wall.position = Vector3(0, 0, 3)
	wall.collision_layer = 1
	wall.collision_mask = 0
	var box := BoxShape3D.new()
	box.size = Vector3(3.6, 1.8, 0.2)
	shape(wall, box, 0.9)
	var mesh := NavigationMesh.new()
	var vertices := PackedVector3Array()
	for z in [-2.0, 2.45, 3.55, 9.0]:
		for x in [-5.0, -2.25, 2.25, 5.0]:
			vertices.append(Vector3(x, 0, z))
	mesh.vertices = vertices
	for j in 3:
		for i in 3:
			if i != 1 or j != 1:
				var k := 4 * j + i
				mesh.add_polygon(PackedInt32Array([k, k + 1, k + 5, k + 4]))
	var region := NavigationRegion3D.new()
	region.navigation_mesh = mesh
	stage.add_child(region)


func guard(x: int, script: String, delayed: bool, method: String, direction: int) -> void:
	var actor := CharacterBody3D.new()
	actor.motion_mode = CharacterBody3D.MOTION_MODE_FLOATING
	actor.collision_layer = 2
	actor.collision_mask = 1
	actor.position = Vector3(x * 0.001, 0, 0)
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.3
	capsule.height = 1.8
	shape(actor, capsule, 0.9)
	guards.append({
		"id": guards.size(), "x": x, "event": script, "delayed": delayed,
		"method": method, "direction": direction, "body": actor,
		"track": Track.new(3 * rate, 2 * rate), "round": 0,
		"goal": null, "serial": 0, "queue": [], "active": 0,
		"path": PackedVector3Array(), "index": 0,
	})


func _initialize() -> void:
	rate = Engine.physics_ticks_per_second
	log_file = FileAccess.open("res://trace.jsonl", FileAccess.WRITE)
	build()
	for x in [-900, -150, 150, 900]:
		for script in ["quiet", "step", "reset", "clear"]:
			for delayed in [false, true]:
				for method in ["ticket", "unguarded", "live"]:
					for direction in [-1, 1]:
						guard(x, script, delayed, method, direction)
	var layout := []
	for g in guards:
		layout.append([g.x, g.event, g.delayed, g.method, g.direction])
	log_file.store_line(JSON.stringify(layout))


func request(g: Dictionary, encounter: int, goal: Variant) -> int:
	if g.goal == goal and g.round == encounter:
		return 0
	g.serial += 1
	g.round = encounter
	g.goal = goal
	g.active = 0
	g.path = PackedVector3Array()
	g.index = 0
	if goal == null:
		return 0
	var to := Vector3(goal.x * 0.001, 0, goal.y * 0.001)
	var path := NavigationServer3D.map_get_path(nav, g.body.position, to, true)
	var wait := rate if g.serial == 1 and g.delayed else 1
	g.queue.append({"due": tick + wait, "tag": g.serial, "path": path})
	return path.size() if path.size() >= 2 and path[-1].distance_to(to) < 0.001 else -1


func receive(g: Dictionary) -> Vector3i:
	var pending := []
	var ok := 0
	var stale := 0
	var dropped := 0
	for packet in g.queue:
		if packet.due > tick:
			pending.append(packet)
			continue
		if packet.tag != g.serial:
			if g.method != "unguarded":
				dropped += 1
				continue
			stale += 1
		else:
			ok += 1
		g.active = packet.tag
		g.path = packet.path
		g.index = 0
	g.queue = pending
	return Vector3i(ok, stale, dropped)


func move(g: Dictionary, dt: float) -> int:
	var body: CharacterBody3D = g.body
	while g.index < g.path.size() and body.position.distance_to(g.path[g.index]) <= 0.001:
		g.index += 1
	if g.index >= g.path.size():
		body.velocity = Vector3.ZERO
		return 0
	var v: Vector3 = g.path[g.index] - body.position
	body.velocity = v.limit_length(SPEED * dt) / dt
	return int(body.move_and_slide())


func step(g: Dictionary, dt: float) -> void:
	var actor: CharacterBody3D = g.body
	var target := Vector2i(g.direction * clampi(roundi(2400.0 * (float(tick) / rate - 0.5)), 0, 1800), 6000)
	var from := actor.position + Vector3.UP * 1.6
	var to := Vector3(target.x * 0.001, 1.2, 6)
	var opaque: bool = tick * 2 >= rate and (g.event != "clear" or tick * 2 < 3 * rate)
	var edge := ceili(0.75 * rate)
	var encounter := int(g.event == "reset" and tick >= edge)
	var ray := PhysicsRayQueryParameters3D.create(from, to, 1 if opaque else 0)
	var hit := stage.get_world_3d().direct_space_state.intersect_ray(ray)
	var visual := hit.is_empty() and encounter == 0
	var audible: bool = g.event == "step" and tick == edge
	var list := []
	if visual:
		list.append({"kind": "sight", "id": tick * 2, "round": encounter, "at": tick, "point": target})
	if audible:
		list.append({"kind": "noise", "id": tick * 2 + 1, "round": encounter, "at": tick, "point": target})
	var result: Dictionary = g.track.step(tick, encounter, list)
	var goal: Variant = result.goal
	if result.mode == "search" and g.method == "live":
		goal = target
	var sent := request(g, encounter, goal)
	var arrivals := receive(g)
	var contact := move(g, dt)
	var marker: int = EMPTY if result.goal == null else result.goal.x
	var selected: int = EMPTY if goal == null else goal.x
	var endpoint: int = EMPTY if g.path.is_empty() else roundi(g.path[-1].x * 1000)
	log_file.store_line(JSON.stringify([
		g.id, tick, target.x, int(visual), int(audible), encounter, MODES.find(result.mode),
		marker, selected, sent, g.serial, arrivals.x, arrivals.y, arrivals.z, g.active,
		endpoint, roundi(actor.position.x * 1000), roundi(actor.position.z * 1000),
		contact, g.index, g.path.size()
	]))


func _physics_process(dt: float) -> bool:
	if tick == -1:
		nav = stage.get_world_3d().navigation_map
	if tick == 0 and NavigationServer3D.map_get_iteration_id(nav) == 0:
		return false
	if tick >= 0:
		for g in guards:
			step(g, dt)
	tick += 1
	if tick >= rate * 5:
		log_file.store_line(JSON.stringify({
			"state": PhysicsServer3D.body_get_direct_state(wall.get_rid()).get_class(),
			"rate": rate, "version": Engine.get_version_info().string,
		}))
		log_file.close()
		quit()
	return false
