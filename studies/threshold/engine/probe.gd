extends SceneTree
## A prescribed path, with no body response or accumulated integration error.

func _initialize() -> void:
	root.add_child(Probe.new())


class Probe extends Node:
	const A := 0.60
	const B := 0.20
	const C := 0.62
	const OMEGA := PI / 3
	const SCALE := 1000.0
	const PARTS := 16
	const RATE := 60.0
	const HALF_DEPTHS := [0.002, 0.05]
	var alpha := atan2(B, A)
	var radius := sqrt(A * A + B * B)
	var is_2d := OS.get_cmdline_user_args()[0] == "2d"
	var challenge := OS.get_cmdline_user_args()[1] == "challenge"
	var stream: FileAccess
	var space
	var query
	var cast_node
	var step := 0
	var calls := 0
	var unresolved := false
	var witness

	# Four independent wall layers, one per (thickness, wall margin) pair.
	func _ready() -> void:
		if is_2d:
			query = PhysicsShapeQueryParameters2D.new()
			cast_node = ShapeCast2D.new()
		else:
			query = PhysicsShapeQueryParameters3D.new()
			cast_node = ShapeCast3D.new()
		cast_node.enabled = false
		add_child(cast_node)
		for index in (2 if is_2d else 4):
			for side in [-1, 1]:
				var wall
				var collider
				var x: float = side * (C + 0.5)
				if is_2d:
					wall = StaticBody2D.new()
					collider = CollisionShape2D.new()
					wall.position = Vector2(x * SCALE, 0)
				else:
					wall = StaticBody3D.new()
					collider = CollisionShape3D.new()
					wall.position = Vector3(x, 0, 0)
				wall.collision_layer = 1 << index
				wall.collision_mask = 0
				collider.shape = box(0.5, HALF_DEPTHS[index % 2], 0.04 if index >= 2 else 0.0)
				wall.add_child(collider)
				add_child(wall)

	func box(a: float, b: float, margin: float):
		if is_2d:
			var rect := RectangleShape2D.new()
			rect.size = Vector2(2 * a * SCALE, 2 * b * SCALE)
			return rect
		var prism := BoxShape3D.new()
		prism.size = Vector3(2 * a, 1, 2 * b)
		prism.margin = margin
		return prism

	func pose(shape, z: float, yaw: float) -> bool:
		query.shape = shape
		if is_2d:
			query.motion = Vector2.ZERO
			query.transform = Transform2D(-yaw, Vector2(0, z * SCALE))
		else:
			query.motion = Vector3.ZERO
			query.transform = Transform3D(Basis(Vector3.UP, yaw), Vector3(0, 0, z))
		return not space.intersect_shape(query, 1).is_empty()

	func cast_from_pose(dz: float) -> Array:
		if is_2d:
			query.motion = Vector2(0, dz * SCALE)
		else:
			query.motion = Vector3(0, 0, dz)
		var pair = space.cast_motion(query)
		return [pair[0], pair[1]]

	func control(name: String, z: float, yaw: float) -> void:
		var shape = box(A, B, 0)
		var initial := pose(shape, z, yaw)
		var direct := cast_from_pose(2 - z)
		cast_node.shape = shape
		cast_node.global_transform = query.transform
		cast_node.collision_mask = query.collision_mask
		cast_node.margin = 0
		cast_node.target_position = cast_node.to_local(query.transform.origin + query.motion)
		cast_node.force_shapecast_update()
		var node := [cast_node.get_closest_collision_safe_fraction(),
			cast_node.get_closest_collision_unsafe_fraction()]
		record([name, initial, direct, node, cast_node.is_colliding()])

	func angle(t: float, lead: float) -> float:
		var yaw := clampf(alpha + OMEGA * (t + lead), 0, OMEGA)
		return -yaw if challenge else yaw

	func enclosing(mid: float, half_dt: float, lead: float, speed: float, margin: float) -> bool:
		var yaw := angle(mid, lead)
		var delta := maxf(absf(angle(mid - half_dt, lead) - yaw),
			absf(angle(mid + half_dt, lead) - yaw))
		var arc := 2 * radius * sin(delta / 2)
		var u := A + speed * half_dt * absf(sin(yaw)) + arc
		var v := B + speed * half_dt * absf(cos(yaw)) + arc
		return pose(box(u, v, margin), speed * mid, yaw)

	# Separate follow-up. A parent midpoint can be found before an earlier child.
	func inspect(parcel, mid: float, dt: float, lead: float, speed: float, margin: float, depth: int) -> bool:
		calls += 1
		if not enclosing(mid, dt, lead, speed, margin):
			return false
		calls += 1
		if pose(parcel, speed * mid, angle(mid, lead)):
			witness = mid
			return true
		if depth == 8:
			unresolved = true
			return false
		return inspect(parcel, mid - dt / 2, dt / 2, lead, speed, margin, depth + 1) or \
			inspect(parcel, mid + dt / 2, dt / 2, lead, speed, margin, depth + 1)

	func search(parcel, phase: float, lead: float, speed: float, margin: float) -> Array:
		calls = 0
		unresolved = false
		witness = null
		for tick in range(-16, 16):
			var mid := (tick + phase + 0.5) / RATE
			if inspect(parcel, mid, 0.5 / RATE, lead, speed, minf(margin, 0.016), 0):
				return ["hit", calls, roundi((witness * RATE - phase) * 512)]
		return ["refine" if unresolved else "clear", calls, null]

	func trial(name: String, lead: float, phase: float, profile: String) -> void:
		var speed := 1.25 if challenge else 1.0
		var layer := (1 if name == "C-thick" else 0) + (2 if profile == "both" else 0)
		query.collision_mask = 1 << layer
		query.margin = (SCALE if is_2d else 1.0) * (0.001 if profile == "query" else 0.0)
		var margin := 0.04 if profile in ["parcel", "both"] else 0.0
		var parcel = box(A, B, margin)
		var samples := []
		var casts := []
		var witnesses := []
		var guards := []
		var half_dt := 0.5 / (RATE * PARTS)
		for tick in range(-16, 17):
			var start := (tick + phase) / RATE
			if pose(parcel, speed * start, angle(start, lead)):
				samples.append(tick)
			if tick == 16:
				break
			var pair := cast_from_pose(speed / RATE)
			if pair != [1.0, 1.0]:
				casts.append([tick, pair[0], pair[1]])
			for j in PARTS:
				var index := tick * PARTS + j
				var mid := start + (2 * j + 1) * half_dt
				var yaw := angle(mid, lead)
				if pose(parcel, speed * mid, yaw):
					witnesses.append(index)
				if enclosing(mid, half_dt, lead, speed, margin):
					guards.append(index)
		record([name, profile, samples, casts, witnesses, guards,
			search(parcel, phase, lead, speed, margin)])

	func record(data: Array) -> void:
		stream.store_line(JSON.stringify(data, "", true, true))

	func _physics_process(_delta: float) -> void:
		step += 1
		if step != 4:
			return
		if is_2d:
			space = get_viewport().world_2d.direct_space_state
		else:
			space = get_viewport().world_3d.direct_space_state
		stream = FileAccess.open("res://trace.jsonl", FileAccess.WRITE)
		var ver := Engine.get_version_info()
		var frac = ProjectSettings.get_setting("physics/jolt_physics_3d/collisions/collision_margin_fraction")
		record([ver.string, ver.hash, space.get_class(), Engine.physics_ticks_per_second, frac])
		if challenge:
			var q := sqrt(radius * radius - C * C)
			var limit := acos(C / radius) / OMEGA + (q + 0.002) / 1.25
			trial("mirror-in", limit - 0.001, 0.25, "zero")
			trial("mirror-out", limit + 0.001, 0.25, "zero")
		else:
			query.collision_mask = 1
			control("flat", -2.5, 0)
			control("widest", -2.5, alpha)
			control("inside", 0, alpha)
			var profiles := ["zero", "query"]
			if not is_2d:
				profiles.append_array(["parcel", "both"])
			for profile in profiles:
				var lead_b := 0.10 + asin(0.10 / radius) / OMEGA
				trial("B", lead_b, 0, profile)
				trial("B-half", lead_b, 0.5, profile)
				trial("C", 0.35, 0, profile)
				for k in range(35, 39):
					trial(str(k), k / RATE - alpha / OMEGA, 0, profile)
				trial("C-thick", 0.35, 0, profile)
		stream.close()
		get_tree().quit()
