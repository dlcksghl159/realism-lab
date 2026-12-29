extends SceneTree
## Draw two copies at the same time and lens. Combine only after the last draw.
const Light = preload("light.gd")
const Driver = preload("driver.gd")
var room := Light.new()
var jobs := {}
var folder := ""
var size := Vector2i(480, 384)


func _initialize():
	run.call_deferred()


func run():
	var args := OS.get_cmdline_user_args()
	if args.size() != 5 or DisplayServer.get_name() == "headless":
		printerr("Use a renderer. Pass a GLB, helper, background, output directory and take.")
		quit(2)
		return
	folder = args[3]
	var mode := args[4]
	if mode not in ["test", "clock", "light", "tuck"]:
		quit(2)
		return
	if mode != "test":
		size = Vector2i(1440, 1152)
	room.open(root, Image.load_from_file(args[2]), size)
	for name in ["paired", "direct", "native"]:
		var job := Driver.new()
		if not job.open(args[0], load(args[1]), name):
			quit(3)
			return
		jobs[name] = job
		job.stage.visible = false
		room.view.add_child(job.stage)
	for take in ["clock", "light", "tuck"]:
		if take != mode and mode != "test":
			continue
		var count := 144 if take == "clock" else 120
		if take == "tuck":
			count = 1
		for f in count:
			if mode == "test" and f % 8 != 0:
				continue
			if not await expose(take, f):
				quit(1)
				return
			if f % 24 == 0:
				print(take, " ", f)
	room.view.free()
	quit()


func expose(take: String, f: int) -> bool:
	var t := (2196 + f) / 240.0 if take == "clock" else 9.275
	if take == "tuck":
		t = 7.8
	jobs.paired.seek(t)
	var target := Light.center(jobs.paired.stage)
	var swing := 0.0
	room.zoom = 1.18 if take != "tuck" else 1.62
	if take == "light":
		room.zoom = 3.18
		target += Vector3(0.008, -0.054, 0.0)
		swing = 1.2 * sin(TAU * f / 120.0)
		room.rim.light_energy = 1.05
	else:
		room.rim.light_energy = 0.75
	room.rim.look_at(-Vector3(0.55, 0.37, -0.8).rotated(Vector3.UP, swing))
	room.move(target)
	var result := Image.create_empty(size.x * 2, size.y, false, Image.FORMAT_RGB8)
	var index := 0
	var stages := ["native", "direct"]
	if take == "light":
		stages = ["direct", "paired"]
	elif take == "tuck":
		stages = ["native", "paired"]
	for which in stages:
		var job = jobs[which]
		job.stage.visible = true
		if not job.seek(t):
			return false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		var photo: Image = room.view.get_texture().get_image()
		photo.convert(Image.FORMAT_RGB8)
		result.blit_rect(photo, Rect2i(Vector2i.ZERO, size), Vector2i(index * size.x, 0))
		job.stage.visible = false
		index += 1
	var path := folder.path_join("%s-%03d.png" % [take, f])
	return result.save_png(path) == OK
