extends "res://main.gd"
## One paused scene. Each view goes A B B A, allowing a pixel repeat check.
var browser
var step := -35
var counter := 0
var logbook := []
var done := false
const N := 16
const CYCLE := 5


func _ready() -> void:
	super()
	browser = JavaScriptBridge.get_interface("window")
	browser.plate = -1
	hud.visible = false


func frame(subject: Vector3,yaw: float,pitch: float,range_m: float,lens: float,shift := 0.) -> void:
	var arm := Vector3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
	var side := Vector3(cos(yaw),0.,-sin(yaw))
	camera.global_position = subject+arm*range_m
	camera.look_at(subject-side*shift*range_m*tan(deg_to_rad(lens*.5)))
	camera.fov = lens


func shot(i: int, on: bool) -> void:
	var body := game.actor.position
	var deck: ShaderMaterial = game.port.wharf
	var sun := i in [0,1,2,3]
	var reflection := i in [4,5,6]
	var line := i in [7,8]
	var trees := i in [9,10]
	var boots := i in [11,12]
	world.lamp.visible = on or not sun
	world.reflect_scene(on or not reflection)
	world.ocean.set_shader_parameter("wash",2. if line and not on else 3.)
	world.banks.forest.visible = on or not trees
	deck.set_shader_parameter("hero",Vector3(0.,100.,0.))
	deck.set_shader_parameter("detailed",on or not boots)
	hud.visible = i>=13
	hud.set_meta("plain",not on)
	hud.last_centre = Vector2.INF
	hud.queue_redraw()
	match i:
		0: frame(body+Vector3.UP*1.44,2.54,.01,2.04,33.,.808)
		1: frame(body+Vector3.UP*1.28,2.694,-.054,2.637,33.,.77)
		2: frame(body+Vector3.UP*1.28,-.502,-.054,2.637,33.,.77)
		3: frame(body+Vector3.UP*1.28,2.50,.036,2.578,33.,.51)
		4: frame(Vector3(-42.3,3.44,-61.85),.637,.097,46.92,32.9)
		5: frame(Vector3(0.,1.28,-8.16),-1.3,.103,37.,30.)
		6: frame(Vector3(11.92,.01,-15.8),1.56,.173,6.55,34.,-.549)
		7: frame(Vector3(-42.3,-.1,-61.85),1.,.64,47.,31.)
		8: frame(Vector3(0.,-.55,-9.08),1.5,.83,21.,41.)
		9: frame(Vector3(-42.3,5.8,-61.85),.791,.104,51.12,38.)
		10: frame(Vector3(0.,2.51,-7.82),1.217,.231,48.,38.)
		11: frame(body+Vector3.UP*.19,2.1,.254,1.49,32.)
		12: frame(body+Vector3.UP*.132,2.87,.397,1.16,38.)
		13,14,15:
			var angle := [.092,.025,.141]
			camera.position = body+Vector3(sin(angle[i-13])*4.166,1.67+.14*(i-13),cos(angle[i-13])*4.166)
			camera.look_at(body+Vector3.UP*1.194)
			camera.fov = 53.


func _process(dt: float) -> void:
	if done:
		return
	step += 1
	if step < 0:
		super(dt)
		return
	world.locked = true
	hud.set_process(false)
	var j := step/CYCLE
	if j>=N*4:
		browser.plates = JSON.stringify(logbook)
		done = true
		return
	if step%CYCLE==0:
		shot(j/4,j%4 in [1,2])
	elif step%CYCLE==CYCLE-1:
		var c := camera.position
		var p := hud.marker_box.get_center()
		logbook.append([j,world.clock,c.x,c.y,c.z,camera.fov,game.stage,p.x,p.y,hud.hero_box.intersects(hud.marker_box)])
		browser.plate = j
