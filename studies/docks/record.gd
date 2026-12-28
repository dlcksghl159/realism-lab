extends "res://main.gd"
## Exported only in the recording project, never in the public game.
const Driver = preload("res://passage.gd")
var browser
var frame := -68
var log_frames := []
var sounds := []
var exported := false

func _ready() -> void:
	if OS.has_feature("web"):
		browser = JavaScriptBridge.get_interface("window")
	super()
	game.cue.connect(record_cue)
	sound.fired.connect(func(key:String,gain:float) -> void: sounds.append([frame,sound.SAMPLES[key].resource_path.get_file(),gain]))


func record_cue(kind: String) -> void:
	if kind not in ["step","far"]:
		print("CUE ",frame," ",kind," ",game.stage," ",game.actor.position.snapped(Vector3.ONE*.001))


func _physics_process(dt: float) -> void:
	frame += 1
	Driver.tick(frame,_input)
	super(dt)
	var p := game.actor.position
	log_frames.append([frame,game.stage,game.floor_id,p.x,p.y,p.z,game.ready_to_work,game.clock,game.falls,sound.decks.diesel.volume_db])


func _process(dt: float) -> void:
	super(dt)
	if frame >= 598 and not exported:
		exported = true
		print("END ",game.stage," ",game.jumps," ",game.falls," ",game.recalls," ",game.clock)
		if browser:
			browser.effects = JSON.stringify(sounds)
			browser.recording = JSON.stringify(log_frames)
		else:
			print("EFFECTS ",JSON.stringify(sounds))
			print("PATH_DATA ",JSON.stringify(log_frames))
			# In fixed-step headless mode the audio thread still runs in real time.
			sound.gate(false,true)
			for _i in 14:
				OS.delay_msec(20)
				await get_tree().process_frame
			get_tree().quit(0 if (game.stage==3 and game.falls==0 and game.recalls==0) else 1)
	if browser:
		browser.reel = frame
