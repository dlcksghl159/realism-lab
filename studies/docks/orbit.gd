extends "res://main.gd"
## Headless layout fixture. Flight and mission code continue to own the poses.
const Bearing = preload("res://src/bearing.gd")
const Waypoint = preload("res://src/waypoint.gd")
const Driver = preload("res://passage.gd")
const STOPS := [1,80,127,220,328]
const SIZES := [
	Vector3i(390,844,1),Vector3i(844,390,1),Vector3i(1280,720,1),Vector3i(1920,1080,1),
	Vector3i(320,568,2),Vector3i(568,320,2),Vector3i(393,852,2),Vector3i(852,393,2),
	Vector3i(768,1024,2),Vector3i(1024,768,2),Vector3i(1365,768,1),Vector3i(2560,1080,1),
	Vector3i(360,800,3),Vector3i(800,360,3),Vector3i(412,915,2),
	Vector3i(915,412,2),Vector3i(1440,900,1),Vector3i(2160,900,1)
]
var step := -68
var grid: SubViewport
var eye: Tracker
var panel: HUD
var out: FileAccess
var first := 0
var last := 4
var bearing := false
var reverse := false


func _ready() -> void:
	super()
	var args := OS.get_cmdline_user_args()
	out = FileAccess.open(args[0],FileAccess.WRITE)
	match args[1]:
		"held":
			first = 4
			last = 12
		"revisit":
			last = 12
			bearing = true
		"reverse":
			first = 12
			last = SIZES.size()
			bearing = true
			reverse = true
	grid = SubViewport.new()
	grid.world_3d = get_viewport().world_3d
	grid.render_target_update_mode = SubViewport.UPDATE_DISABLED
	add_child(grid)
	eye = Tracker.new()
	grid.add_child(eye)
	panel = HUD.new()
	panel.game = game
	panel.camera = eye
	panel.helm = Helm.new()
	grid.add_child(panel)
	panel.set_process(false)
	hud.visible = false
	sound.gate(false,true)


func _physics_process(dt: float) -> void:
	step+=1
	Driver.tick(step,_input)
	super(dt)


func _process(dt: float) -> void:
	super(dt)
	if step not in STOPS:
		return
	print("STATION ",step," ",game.stage," ",game.floor_id," ",game.ready_to_work," ",game.actor.position)
	if not game.ready_to_work and game.wet<=0.:
		panel.hold = maxf(0.,hud.hold-dt)
		panel.message = hud.message
		for index in range(first,last):
			setup_screen(SIZES[index])
			for mode in 3:
				panel.helm.scheme = mode
				var tilts := [.111,.299,1.231] if index<4 else [.18,.51,.84]
				if reverse:
					tilts = [.146,.387,.93]
				for angle in tilts:
					record_pan(index,mode,angle)
	if step == STOPS.back():
		out.close()
		get_tree().quit()


func setup_screen(spec: Vector3i) -> void:
	var css := Vector2(spec.x,spec.y)
	panel.pixels_for_test = css*spec.z
	panel.density = spec.z
	var logical := (css*maxf(1280./css.x,720./css.y)).round()
	grid.size = Vector2i(logical)
	panel.size = logical


func record_pan(index: int, mode: int, pitch: float) -> void:
	panel.previous_choice = 0
	eye.home(game,true)
	eye.tilt = pitch
	var frames := []
	var previous := Vector2.INF
	var prior := Vector2.INF
	for sample in range(360 if reverse else 120):
		eye.yaw = deg_to_rad(.5-sample if reverse else 3.*sample)
		eye.goal = eye.yaw
		eye.follow(game,1./60.)
		panel._draw()
		var blockers := []
		for b in panel.avoid:
			blockers.append([b.position.x,b.position.y,b.end.x,b.end.y])
		var c := panel.marker_box.get_center()
		var aim := panel.pointer
		var result := Waypoint.place(panel.bounds,aim,panel.clipped_for_test,panel.avoid,previous)
		var proposal := []
		if result.is_finite():
			var link := not panel.clipped_for_test and result.distance_to(aim)>29. and Waypoint.clear_link(result,aim,panel.avoid)
			proposal = [result.x,result.y,int(link)]
		previous = result
		if bearing:
			var at := game.port.port(game.stage,true)+Vector3.UP*(1.574 if game.stage==0 else 1.147)
			var from_eye := at-eye.global_position
			var basis := eye.global_basis
			var pos := Bearing.project(eye,at,panel.bounds)
			var goal := Vector2(pos.x,pos.y)
			var clipped := pos.z!=0. or pos.w!=0.
			var fresh := Waypoint.place(panel.bounds,goal,clipped,panel.avoid,prior)
			var slot := []
			if fresh.is_finite():
				var link := not clipped and fresh.distance_to(goal)>29. and Waypoint.clear_link(fresh,goal,panel.avoid)
				slot = [fresh.x,fresh.y,int(link)]
			prior = fresh
			frames.append([basis.x.dot(from_eye),basis.y.dot(from_eye),-basis.z.dot(from_eye),eye.fov,
				aim.x,aim.y,int(panel.clipped_for_test),proposal,pos.x,pos.y,int(clipped),slot,blockers])
		else:
			frames.append([aim.x,aim.y,int(panel.clipped_for_test),c.x,c.y,blockers,proposal])
	out.store_line(JSON.stringify([index,mode,step,pitch,panel.bounds.x,panel.bounds.y,frames],"",false,true))
