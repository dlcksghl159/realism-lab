extends RefCounted
## One controller for an upright CharacterBody3D on horizontal decks.
## Call step() exactly once per physics tick. The body origin is at the sole.
## Only AnimatableBody3D supports with a rigid yaw + XZ translation are carried.
## Pass world-space ground velocity, jump speed (0 for no jump) and gravity in SI units.

var body: CharacterBody3D
var support: PhysicsBody3D
var previous := Transform3D.IDENTITY
var carry := Vector3.ZERO
var relative := Vector3.ZERO
var departed := false
var landed := false


func _init(actor: CharacterBody3D) -> void:
	body = actor
	# This controller owns carry, including the first airborne step.
	body.platform_floor_layers = 0
	body.platform_wall_layers = 0
	body.platform_on_leave = CharacterBody3D.PLATFORM_ON_LEAVE_DO_NOTHING


static func pose(surface: PhysicsBody3D) -> Transform3D:
	return PhysicsServer3D.body_get_state(surface.get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM)


static func contact(actor: CharacterBody3D) -> PhysicsBody3D:
	if not actor.is_on_floor():
		return null
	var threshold := cos(actor.floor_max_angle)
	for slide_index in actor.get_slide_collision_count():
		var hit := actor.get_slide_collision(slide_index)
		for index in hit.get_collision_count():
			if hit.get_normal(index).dot(Vector3.UP) >= threshold:
				var floor_body := hit.get_collider(index) as PhysicsBody3D
				if is_instance_valid(floor_body):
					return floor_body
	# A snap may be absent from the slides. The centre can already be
	# beyond a ledge while the rounded edge of the capsule is supported.
	# Query the actual shape without applying a second movement.
	var snap := KinematicCollision3D.new()
	var reach := maxf(actor.floor_snap_length, 0.04)
	var from := actor.global_transform.translated(Vector3.UP * 0.02)
	if actor.test_move(from, Vector3.DOWN * (reach + 0.02), snap, actor.safe_margin, false, 4):
		for index in snap.get_collision_count():
			if snap.get_normal(index).dot(Vector3.UP) >= threshold:
				var floor_body := snap.get_collider(index) as PhysicsBody3D
				if is_instance_valid(floor_body):
					return floor_body
	return null


func reset() -> void:
	# After a respawn or a discontinuous platform edit, forget the old pose.
	support = null
	carry = Vector3.ZERO
	relative = Vector3.ZERO
	departed = false
	landed = false


func step(dt: float, walk: Vector3, kick := 0.0, gravity := 9.8) -> void:
	var from_floor := body.is_on_floor()
	var start := body.global_position
	carry = Vector3.ZERO
	if from_floor:
		if is_instance_valid(support) and support.is_inside_tree() and support is AnimatableBody3D:
			var local_point := previous.affine_inverse() * start
			carry = pose(support) * local_point - start
			carry.y = 0.0
		var up := kick if kick > 0.0 else -gravity * dt
		body.velocity = Vector3(walk.x, up, walk.z) + carry / dt
	else:
		body.velocity.y -= gravity * dt
	# The solver sees one request. A wall can remove part or all of the carry.
	body.move_and_slide()
	relative = (body.global_position - start - carry) / dt
	departed = from_floor and not body.is_on_floor()
	landed = not from_floor and body.is_on_floor()
	support = contact(body)
	if is_instance_valid(support):
		previous = pose(support)
