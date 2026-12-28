extends "res://main.gd"
## Replay complete prefixes. Only the press offsets vary within one build.
const Driver = preload("res://passage.gd")
const AT := [104,219,349]
const UP := [51,166,296]
const USE := [122,235,368]
var grid := []
var row := -1
var frame := -1
var phase := 0
var station := 0
var jump_at := 0
var use_at := 0
var mode := ""
var accepted := -1
var eligible := -1
var rejected := []
var jump_ticks := []
var gap := 0
var stopped_ticks := 0
var fresh := -1
var condition := ""
var ending := false


func _ready() -> void:
	super()
	hud.visible = false
	helm.options.sound = false
	sound.gate(false,true)
	game.cue.connect(observe_cue)
	condition = OS.get_cmdline_user_args()[0]
	for n in 3:
		if condition!="clear":
			for d in range(-18,13):
				grid.append([n,0,d,"early"])
			for j in [-9,-4,3,6,9]:
				for d in [-19,-13,-12,-11,-10,-7,-6,-3,-2,-1,0,1,5]:
					grid.append([n,j,d,"new"])
		if condition in ["current","clear","game"]:
			for action in ["use","jump"]:
				grid.append([n,0,-3,action])
	start_row()


func observe_cue(id: String) -> void:
	if phase<1:
		return
	if id=="jump":
		jump_ticks.append(frame)
	if id=="far" and game.stage==station:
		rejected.append(frame)
	if id in ["take","charge","light"] and game.stage==station+1:
		accepted = frame


func start_row() -> void:
	phase = 0
	row += 1
	if row>=grid.size():
		ending = true
		get_tree().quit()
		return
	var test: Array = grid[row]
	station = test[0]
	jump_at = UP[station]+test[1]
	use_at = AT[station]+test[2]
	mode = test[3]
	frame = -14
	rejected.clear()
	jump_ticks.clear()
	accepted = -1
	eligible = -1
	gap = 0
	stopped_ticks = 0
	fresh = -1
	helm.clear()
	game.restart()
	hud.hold = 0.
	camera.home(game,true)
	finished = 0.
	phase = 1


func _physics_process(dt:float) -> void:
	if ending:
		return
	if frame==use_at and mode in ["use","jump"] and gap<8:
		if gap==0:
			Driver.send(_input,KEY_P)
			stopped_ticks = ticks
		elif gap==1:
			Driver.send(_input,-KEY_P)
			Driver.send(_input,-KEY_E if mode=="use" else -KEY_SPACE)
		super(dt)
		if not world.locked or ticks!=stopped_ticks:
			push_error("Pause failed")
		gap += 1
		return
	if gap==8:
		Driver.send(_input,KEY_P)
		Driver.send(_input,-KEY_P)
		gap += 1
	frame += 1
	for key in Driver.MOVES.get(frame,[]):
		if frame in [UP[station],UP[station]+1,USE[station],USE[station]+1]:
			continue
		Driver.send(_input,key)
	if frame in [jump_at,jump_at+1]:
		Driver.send(_input,KEY_SPACE if frame==jump_at else -KEY_SPACE)
	if frame==use_at:
		Driver.send(_input,KEY_SPACE if mode=="jump" else KEY_E)
	if frame==use_at+1 and gap==0:
		Driver.send(_input,-KEY_E)
	if gap==9 and frame in [AT[station]+6,AT[station]+7]:
		fresh = AT[station]+6
		var code := KEY_SPACE if mode=="jump" else KEY_E
		Driver.send(_input,code if frame==fresh else -code)
	super(dt)
	if eligible<0 and ((game.stage==station and game.ready_to_work) or game.stage==station+1):
		eligible = frame
	if frame==AT[station]+29:
		var sample := [condition,station,mode,jump_at,use_at,eligible,accepted,rejected,jump_ticks,fresh,game.stage,game.floor_id,game.falls]
		print("ROW ",JSON.stringify(sample))
		start_row()


func _process(_dt: float) -> void:
	# No rendering or camera orbit in the command replay. Keep initial yaw.
	pass
