extends SceneTree
## Run snapshots and wall-clock measurements in separate passes. See ../godot.md.
const Driver = preload("driver.gd")
const SetUp = preload("light.gd")
const MODES := ["native", "keys", "direct", "paired"]
const SHOTS := [1113, 1084, 1161, 914, 1139, 901, 936, 940, 1072, 961, 1069, 1077, 880, 978, 1153, 1111]
const ORDER := [0, 1, 3, 2]
const WARM := 32
const COUNT := 240
var room = SetUp.new()
var jobs := {}
var folder: String


func _initialize():
	run.call_deferred()


func _show(active: String):
	for mode in jobs:
		jobs[mode].stage.visible = mode == active


func _frames() -> bool:
	for frame in SHOTS:
		var t: float = frame / 120.0
		jobs.paired.seek(t)
		room.move(SetUp.center(jobs.paired.stage))
		for mode in ["native", "direct", "paired"]:
			_show(mode)
			if not jobs[mode].seek(t):
				return false
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var photo: Image = room.view.get_texture().get_image()
			var path := folder.path_join("%s-%d.png" % [mode, frame])
			if photo.save_png(path) != OK:
				return false
	return true


func _time() -> bool:
	var viewport: RID = room.view.get_viewport_rid()
	RenderingServer.viewport_set_measure_render_time(viewport, true)
	var trajectory := PackedVector3Array()
	for i in COUNT:
		jobs.paired.seek((900 + i) / 120.0)
		trajectory.append(SetUp.center(jobs.paired.stage))
	var rows: Array = []
	for block in 8:
		for slot in 4:
			var mode: String = MODES[(ORDER[slot] + block) % 4]
			var job = jobs[mode]
			_show(mode)
			var end := 0
			for k in range(-WARM, COUNT):
				var j := posmod(k, COUNT)
				var t := (900 + j) / 120.0
				var start := Time.get_ticks_usec()
				if not job.seek(t):
					return false
				var cost := Time.get_ticks_usec() - start
				room.move(trajectory[j])
				await RenderingServer.frame_post_draw
				var now := Time.get_ticks_usec()
				var gpu := RenderingServer.viewport_get_measured_render_time_gpu(viewport)
				var cpu := RenderingServer.viewport_get_measured_render_time_cpu(viewport)
				if k >= 0:
					rows.append([block, slot, mode, j, cost, now - end, cpu, gpu])
				end = now
		print("completed block ", block + 1)
	var file := FileAccess.open(folder.path_join("timing.csv"), FileAccess.WRITE)
	file.store_line("block,slot,mode,frame,seek_us,interval_us,view_cpu_ms,view_gpu_ms")
	for row in rows:
		file.store_line("%d,%d,%s,%d,%d,%d,%.6f,%.6f" % row)
	file.close()
	return true


func run():
	var args := OS.get_cmdline_user_args()
	if args.size() != 5 or args[4] not in ["frames", "time"] or DisplayServer.get_name() == "headless":
		printerr("Use a renderer. Pass GLB, helper, background, output directory and frames or time.")
		quit(2)
		return
	folder = args[3]
	room.open(root, Image.load_from_file(args[2]))
	var log := FileAccess.open(folder.path_join(args[4] + "-load.csv"), FileAccess.WRITE)
	log.store_line("mode,import_us,setup_us,tracks,keys,sample_bytes,extra_shapes")
	for mode in MODES:
		var job := Driver.new()
		if not job.open(args[0], load(args[1]), mode):
			quit(2)
			return
		log.store_line("%s,%d,%d,%d,%d,%d,%d" % [
			mode, job.import_us, job.configure_us, job.tracks, job.keys,
			job.clock.sample_bytes if job.clock else 0, job.clock.extra_shapes if job.clock else 0
		])
		room.view.add_child(job.stage)
		job.stage.visible = false
		jobs[mode] = job
	log.close()
	var ok: bool
	if args[4] == "frames":
		ok = await _frames()
	else:
		ok = await _time()
	room.view.free()
	print("complete ", args[4], " ", ok)
	quit(0 if ok else 1)
