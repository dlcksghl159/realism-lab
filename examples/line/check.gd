extends RefCounted


static func run(room) -> void:
	var train = room.train
	var peaks: Array = []
	for lite in [false, true]:
		train.change_tier(lite)
		for method in ["Intact", "Default", "Both"]:
			var compressed: bool = method == "Default"
			train.select_clip(compressed, method == "Both")
			assert(train.retained == 618)
			var high := Vector2.ZERO
			for i in 721:
				train.pose(TAU * 10.5 * i / 720.0)
				for side in ["n", "f"]:
					high.x = max(high.x, train.piston_error(side))
					high.y = max(high.y, train.pin_error(side))
				var wheel := train.engine.find_child("tyren0", true, false) as Node3D
				var turn := wheel.transform.basis.x
				var target := Vector3(cos(i * TAU / 720), sin(i * TAU / 720), 0)
				assert(turn.distance_to(target) < 0.00001)
			print("small ", lite, " ", method, " piston ", high.x, " pin ", high.y)
			if not compressed:
				assert(max(high.x, high.y) < .02)
			peaks.append(high.x)
		for c in 8:
			room.cargo(c)
			assert(train.load_mesh.position.is_equal_approx(train.wagon.position))
			for k in [0, .125, .25, .5, .75, 1]:
				room.scrub(k)
				assert(abs(train.engine.position.x + 0.083 - train.wagon.position.x) < 1e-7)
				assert(abs(train.link.position.x - 0.047 - train.engine.position.x) < 1e-7)
		for lens in 5:
			room.set_lens(lens)
			assert(room.camera.global_transform.is_finite())
	room.problem()
	print("Alignment test at 47/60 ", train.piston_error("f"))
	room.clip()
	assert(train.piston_error("f") < 0.001)
	room.pinned()
	assert(train.compact and train.piston_error("f") < 0.001)
	room.quality()
	assert(train.compact and train.piston_error("f") < 0.001)
	room.pinned()
	assert(not train.compact and not train.optimized)
	room.play()
	room._process(1.0)
	assert(room.playing)
	print(
		"Workshop passed both model sets, 8 loads, 5 cameras, playback and 721 positions for each of 3 clips"
	)
	room.get_tree().quit()
