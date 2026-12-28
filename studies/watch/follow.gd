extends "res://moving.gd"
## moving.gd in this temporary project includes the readiness test.
const Route = preload("res://route_queue.gd")
const METHODS := ["strict","threshold","queue","join"]
var pilots := []


func add_pilot(x: int, direction: int, speed: int, frames: int, reset: bool, policy: int) -> void:
	guard(x, "follow", false, METHODS[policy], direction)
	var g: Dictionary = guards.back()
	pilots.append({
		"id": g.id, "body": g.body, "start": x, "speed": speed, "direction": direction,
		"delay": frames, "reset": reset, "policy": policy, "route": Route.new(),
		"context": 0, "submitted": null, "arrivals": [], "moving": false,
	})


func _initialize() -> void:
	rate = Engine.physics_ticks_per_second
	log_file = FileAccess.open("res://trace.jsonl", FileAccess.WRITE)
	build()
	for x in [-900,-150,150,900]:
		for direction in [-1,1]:
			for speed in [900,1800]:
				for frames in [1,ceili(rate / 8.0),ceili(rate / 4.0)]:
					for reset in [false, true]:
						for policy in 4:
							add_pilot(x, direction, speed, frames, reset, policy)
	var layout := []
	for p in pilots:
		layout.append([p.start, p.direction, p.speed, p.delay, p.reset, METHODS[p.policy]])
	log_file.store_line(JSON.stringify(layout))


# This predicate is specific to a level floor with exactly one expanded obstacle.
func straight(a: Vector3, b: Vector3) -> bool:
	var region := AABB(Vector3(-2.15,-1,2.55), Vector3(4.3,2,0.9))
	return not region.has_point(a) and not region.has_point(b) and region.intersects_segment(a, b) == null


func expired(p: Dictionary, goal: Vector3) -> bool:
	if p.submitted == null or p.goal_x == goal.x:
		return false
	if p.policy == 0:
		return true
	if p.policy == 1:
		return absf(p.goal_x - goal.x) >= 0.29999 or (not p.moving and p.arrivals.is_empty())
	return false


func drive(p: Dictionary, dt: float) -> void:
	var actor: CharacterBody3D = p.body
	var route: Route = p.route
	var encounter := 0
	if p.reset and tick >= rate * 2:
		encounter = 1 if tick * 2 < rate * 5 else 2
	var phase := fposmod(float(tick) * p.speed / rate + 1800.0, 7200.0)
	var x: int = p.direction * roundi(1800.0 - absf(phase - 3600.0)) * (-1 if encounter == 2 else 1)
	var goal := Vector3(x * 0.001, 0, 6)
	if encounter != p.context or expired(p,goal):
		route.begin_context()
		p.context = encounter
		p.submitted = null
	var current := false
	var cancelled := false
	var wrong := false
	var failed := false
	var blocked := false
	while not p.arrivals.is_empty() and p.arrivals[0].due <= tick:
		var reply: Dictionary = p.arrivals.pop_front()
		var status := route.receive(reply.tag, reply.path, actor.position,
				straight if p.policy == 3 else Callable())
		if status == "stale":
			cancelled = true
		elif status == "accepted":
			current = true
			wrong = reply.context != encounter
		else:
			failed = status != "blocked"
			blocked = status == "blocked"
	var destination: Variant = route.advance(actor.position,0.001)
	var sent := 0
	if encounter != 1:
		var threshold := 0.09999 if p.policy > 1 else 1000.0
		sent = route.offer(goal,tick,rate * 2,threshold)
		if sent:
			var path := NavigationServer3D.map_get_path(nav,actor.position,goal,true)
			p.arrivals.append({"due": tick + p.delay,"path":path,"tag":sent,"context":encounter})
			p.submitted = goal
			p.goal_x = goal.x
	p.moving = destination != null
	var collided := false
	if destination != null:
		var offset: Vector3 = destination - actor.position
		actor.velocity = offset.limit_length(SPEED * dt) / dt
		collided = actor.move_and_slide()
	else:
		actor.velocity = Vector3.ZERO
	log_file.store_line(JSON.stringify([p.id,tick,x,encounter,signi(sent),int(current),int(cancelled),
			int(wrong),int(failed),int(blocked),int(collided),
			roundi(actor.position.x*1000),roundi(actor.position.z*1000)]))


func _physics_process(dt: float) -> bool:
	if tick == -1:
		nav = stage.get_world_3d().navigation_map
	if tick == 0 and (NavigationServer3D.map_get_iteration_id(nav)==0 or wait_for_paths()):
		return false
	if tick >= 0:
		for p in pilots:
			drive(p,dt)
	tick += 1
	if tick >= rate * 10:
		log_file.store_line(JSON.stringify({
			"state": PhysicsServer3D.body_get_direct_state(wall.get_rid()).get_class(),
			"rate": rate,"version":Engine.get_version_info().string,
		}))
		log_file.close()
		quit()
	return false
