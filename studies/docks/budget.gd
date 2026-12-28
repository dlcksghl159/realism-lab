extends "res://main.gd"
## Only in the cost fixture. Hold the game state while the renderer runs.
const Driver = preload("res://passage.gd")
const STOPS := [1,80,127,220,328,434,435]
const ORDER := [0,1,5,2,4,3]
const SETTLE := 12
const SAMPLE := 24
const DRAW := SETTLE+SAMPLE
var host
var step := -68
var view := 0
var hold := -1
var record := []
var session := 0


func _ready() -> void:
	super()
	host = JavaScriptBridge.get_interface("window")
	session = int(host.cost_session)
	host.cost_id = -1


func _physics_process(dt: float) -> void:
	if hold >= 0:
		return
	step += 1
	Driver.tick(step,_input)
	super(dt)


func apply_arm(arm: int) -> void:
	world.reflect_scene(arm!=2 and arm!=3)
	world.banks.forest.visible = arm!=1 and arm!=3
	world.ocean.set_shader_parameter("wash",2. if arm==5 else 3.)
	world.set_meta("logical",arm==4)


func _process(dt: float) -> void:
	host.cost_id = -1
	if view>=STOPS.size():
		return
	if hold<0:
		super(dt)
		if step==STOPS[view]:
			if view==6:
				hud.visible = false
				hud.photo.frame(hud,4)
			hud.set_process(false)
			hold = 0
		return
	world.locked = true
	if hold>=12*DRAW:
		view += 1
		if view==STOPS.size():
			host.cost_done = JSON.stringify([game.jumps,game.falls,game.recalls,record])
			return
		apply_arm(0)
		hold = -1
		world.locked = false
		hud.set_process(true)
		return
	var run := hold / DRAW
	var block := run/6
	var arm: int = (ORDER[run%6]+2*session+block+view)%6
	var draw := hold%DRAW
	if draw==0:
		apply_arm(arm)
	if draw==SETTLE-1:
		var size := world.mirror.size if world.reflected else Vector2i.ZERO
		var p := camera.position
		var a := game.actor.position
		record.append([
			view,step,game.stage,game.floor_id,block,run%6,arm,
			size.x,size.y,camera.fov,p.x,p.y,p.z,a.x,a.y,a.z,world.clock
		])
	if draw>=SETTLE:
		host.cost_id = (view*12+run)*SAMPLE+(draw-SETTLE)
	hold += 1
