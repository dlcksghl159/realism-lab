extends Node
## Precomputed effects work with Web sample playback and the native mixer.
## The physics tick chooses the surface. No song or runtime synth is needed.
const Crossing = preload("res://src/crossing.gd")
const SAMPLES := {
	"basin":preload("res://audio/basin.wav"),
	"diesel":preload("res://audio/diesel.wav"),
	"stepStone0":preload("res://audio/stone0.wav"),
	"stepStone1":preload("res://audio/stone1.wav"),
	"stepIron0":preload("res://audio/steel0.wav"),
	"stepIron1":preload("res://audio/steel1.wav"),
	"thump":preload("res://audio/thump.wav"),
	"clang":preload("res://audio/clang.wav"),
	"take":preload("res://audio/clip.wav"),
	"charge":preload("res://audio/coil.wav"),
	"jump":preload("res://audio/push.wav"),
	"light":preload("res://audio/signal.wav"),
	"splash":preload("res://audio/splash.wav")
}

signal fired(clip: String,gain: float)
var decks := {}
var available := true
var stopped := false
var supported := true
var motor_gain := -15.
var step_after := 0.
var previous_step := 0
var unlocked := false


func _ready() -> void:
	supported = not OS.has_feature("web") or AudioServer.get_driver_name()!="Dummy"
	for key in SAMPLES:
		var output := AudioStreamPlayer.new()
		output.stream = SAMPLES[key]
		output.name = key
		decks[key] = output
		add_child(output)


func play(key: String, db: float) -> void:
	var src: AudioStreamPlayer = decks[key]
	src.volume_db = db
	src.play()
	fired.emit(key,db)


func start() -> void:
	unlocked = true
	if available and not stopped and not decks.basin.playing:
		play("basin",-1.7)
		play("diesel",motor_gain)


func gate(allowed: bool, freeze: bool) -> void:
	available = allowed and supported
	stopped = freeze
	for output in decks.values():
		if available:
			output.stream_paused = stopped
		else:
			output.stop()
	if unlocked and available and not stopped:
		start()


func cue(kind: String, game: Crossing) -> void:
	if not available or stopped:
		return
	var metal := game.port.surfaces.find(game.actor.motor.support) in [1,2]
	match kind:
		"step":
			if game.clock < step_after:
				return
			previous_step = 1-previous_step
			play(("stepIron" if metal else "stepStone")+str(previous_step),-.9)
		"return": step_after = game.clock+.095
		"land":
			if game.clock < step_after:
				return
			step_after = game.clock+.11
			play("clang" if metal else "thump",-.47)
		"jump","splash","take","charge": play(kind,-1.05)
		"light": play(kind,-3.14)


func adjust(game: Crossing, dt: float) -> void:
	if not available or stopped:
		return
	var dist := game.actor.position.distance_to(game.port.surfaces[1].position)
	var motion := minf(1.,absf(game.port.current_speed)/1.86)
	var target := -8.6+motion*3.21-1.8*maxf(0.,dist-3.2)
	motor_gain = lerpf(motor_gain,target,1.-exp(-5.4*dt))
	if absf(decks.diesel.volume_db-motor_gain)>.11:
		decks.diesel.volume_db = motor_gain
