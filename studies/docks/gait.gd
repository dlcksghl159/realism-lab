extends SceneTree
## Offline kinematic replay of the same skeleton and foot code as the game.

const Rig = preload("res://src/skipper.gd")
const PATHS := ["careful", "walk", "run", "vary", "circle", "weave"]
const RATES := [24, 30, 60, 120]
const SOLE_MARK := Vector3(0.027, -0.112, 0.031857143)
var stream: FileAccess


func motion(path: String, t: float) -> Vector2:
	match path:
		"careful":
			return Vector2(0.8, 0)
		"walk":
			return Vector2(1.65, 0)
		"run":
			return Vector2(3.6, 0)
		"vary":
			return Vector2(2.05 + 1.19 * sin(2.07 * t), 0)
		"circle":
			return Vector2(1.85, 0.91 * t)
		_:
			return Vector2(2.4, 1.13 * sin(2.3 * t))


func platform(t: float, moving: bool) -> Transform3D:
	if not moving:
		return Transform3D.IDENTITY
	var at := Vector3(1.9 * sin(1.18 * t), 0, 1.4 * (cos(1.18 * t) - 1))
	return Transform3D(Basis(Vector3.UP, 0.91 * t), at)


func point(row: Array, pose: Transform3D, offset := Vector3.ZERO) -> void:
	var p := pose * offset
	row.append_array([p.x, p.y, p.z])


func record(row: Array, player: Rig) -> void:
	var at := player.skeleton.global_transform
	row.append_array([player.height, player.cycle])
	for i in 2:
		var leg := player.feet[i]
		var side := "L" if i == 0 else "R"
		row.append_array([int(leg.planted), int(leg.limited)])
		point(row, at * player.joint(side + "Thigh"))
		point(row, at * player.joint(side + "Calf"))
		var boot := at * player.joint(side + "Boot")
		point(row, boot)
		point(row, boot, SOLE_MARK)


func replay(rate: int, path: String, moving: bool) -> void:
	var world := Node3D.new()
	root.add_child(world)
	var actors: Array[Rig] = []
	for mode in 4:
		var worker := Rig.new(world)
		worker.playback = mode
		actors.append(worker)
	var local_point := Vector3.ZERO
	for i in 8 * rate:
		var t := float(i) / rate
		var deck := platform(t, moving)
		var cmd := motion(path, t)
		var heading := Basis(Vector3.UP, cmd.y)
		var dt := 0.0 if i == 0 else 1.0 / rate
		local_point += heading * Vector3.FORWARD * (cmd.x * dt)
		world.transform = deck * Transform3D(heading, local_point)
		var row := [i, deck.origin.x, deck.origin.z, deck.basis.x.x, deck.basis.z.x,
					local_point.x, local_point.z, cmd.x, cmd.y]
		for worker in actors:
			worker.animate(dt, cmd.x, true, 1, deck, 0.0, 0.0, false, true)
			record(row, worker)
		assert(row.size() == 129)
		stream.store_buffer(PackedFloat32Array(row).to_byte_array())
	world.free()


func _process(_dt: float) -> bool:
	stream = FileAccess.open("res://gait.f32", FileAccess.WRITE)
	for rate in RATES:
		for path in PATHS:
			for moving in [false, true]:
				replay(rate, path, moving)
	stream.close()
	print("gait ", Engine.get_version_info().hash)
	quit(0)
	return true
