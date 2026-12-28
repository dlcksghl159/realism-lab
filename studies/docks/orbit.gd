extends "res://main.gd"
## Headless layout fixture. Flight and mission code continue to own the poses.
const Waypoint = preload("res://src/waypoint.gd")
const Driver = preload("res://passage.gd")
const STOPS := [1,80,127,220,328]
const SIZES := [
	Vector3i(390,844,1),Vector3i(844,390,1),Vector3i(1280,720,1),Vector3i(1920,1080,1),
	Vector3i(320,568,2),Vector3i(568,320,2),Vector3i(393,852,2),Vector3i(852,393,2),
	Vector3i(768,1024,2),Vector3i(1024,768,2),Vector3i(1365,768,1),Vector3i(2560,1080,1)
]
var step := -68
var grid: SubViewport
var eye: Tracker
var panel: HUD
var out: FileAccess
var first := 0
var last := 4


func _ready() -> void:
	super()
	var args := OS.get_cmdline_user_args()
	out = FileAccess.open(args[0],FileAccess.WRITE)
	if args.size()>1 and args[1]=="held":
		first = 4
		last = SIZES.size()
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
	for deg in range(0,360,3):
		eye.yaw = deg_to_rad(deg)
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
		frames.append([aim.x,aim.y,int(panel.clipped_for_test),c.x,c.y,blockers,proposal])
	out.store_line(JSON.stringify([index,mode,step,pitch,panel.bounds.x,panel.bounds.y,frames],"",false,true))
