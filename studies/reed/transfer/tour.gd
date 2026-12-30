extends SceneTree
## Record the real Godot project. No window chrome or operating system cursor.
## Usage in run.md. Open with the extracted workbench as --path.
const FPS := 48
var panel
var target
var folder := ""


func _initialize():
	record.call_deferred()


func record():
	var args := OS.get_cmdline_user_args()
	if (
		DisplayServer.get_name() == "headless"
		or args.size() not in [2, 3]
		or not DirAccess.dir_exists_absolute(args[0])
	):
		printerr("Supply a new directory and a language code. Optionally add proof.")
		quit(2)
		return
	folder = args[0]
	var proof := args.size() == 3 and args[2] == "proof"
	root.size = Vector2i(1920, 1080)
	panel = load("res://start.tscn").instantiate()
	root.add_child(panel)
	for n in 9:
		await process_frame
	if not panel.active or not args[1] in panel.ORDER:
		printerr("Check the extracted workbench and language code.")
		quit(2)
		return
	panel.select_language(panel.ORDER.find(args[1]))
	panel.set_process(false)
	target = panel.pair
	var count := 14 * FPS
	for f in count:
		if proof and f % 24 != 0:
			continue
		direct(f)
		await RenderingServer.frame_post_draw
		if f in [0, 192, 240, 456] or proof:
			await RenderingServer.frame_post_draw
		var image: Image = root.get_texture().get_image()
		var path := folder.path_join("tour-%03d.png" % f)
		if (
			image.get_size() != Vector2i(1920, 1080)
			or FileAccess.file_exists(path)
			or image.save_png(path) != OK
		):
			printerr(
				"Check output dimensions or existing file at ", path, " got ", image.get_size()
			)
			quit(1)
			return
		if f % 96 == 0:
			print(args[1], " ", f, " / ", count)
	quit()


func direct(f: int):
	# Begin with the native wing at the bird's side. Let the clock advance by
	# one source sample per two output pictures, exactly as in the first preset.
	if f == 0:
		panel.preset(0)
	if f < 192:
		panel.playing = f >= 32 and f < 152
		target.set_frame(80 + clampi(f - 32, 0, 118) / 2)
		panel._caption()
		panel._reading()
		return
	# Cut to a detail, then compare across a movable divider. Keep the pose
	# fixed. Finish this pass by turning only the light.
	if f == 192:
		panel.preset(1)
	if f == 240:
		panel.change_layout()
	if f < 456:
		var t := (f - 240) / 48.0
		target.split = (
			0.5
			+ 0.22 * smoothstep(0.0, 0.9, t)
			- 0.48 * smoothstep(0.9, 2.3, t)
			+ 0.20 * smoothstep(2.3, 3.1, t)
		)
		target.light_angle = -0.67 * smoothstep(2.7, 4.1, t)
		target.refresh()
		return
	# Hold a single key in the full clip so the viewer can separate camera
	# motion from animation. Orbit a little past profile to show the volume.
	if f == 456:
		panel.change_layout()
		panel.preset(3)
	var s := smoothstep(0.1, 4.15, (f - 456) / 48.0)
	target.yaw = -4 + 83 * s
	target.pitch = 4 + 13 * sin(PI * s)
	target.zoom = 1.38 - 0.20 * sin(PI * s)
	target.refresh()
