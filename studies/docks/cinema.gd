extends "res://main.gd"
## A camera-only edit of a continuous run. Match the game's input sequence.
const Driver = preload("res://passage.gd")
const ZERO := 792
const LENGTH := 1536
const CUTS := [0,176,318,462,606,768,926,1056,1156,1354,LENGTH]
var host
var moment := -9
var effects := []
var logbook := []
var completed := false
var portraits := false


func _ready() -> void:
	super()
	host = JavaScriptBridge.get_interface("window")
	portraits = bool(host.lake_scout)
	hud.visible = false
	host.lake_frame = -10
	sound.fired.connect(func(key:String,gain:float) -> void:
		effects.append([moment,sound.SAMPLES[key].resource_path.get_file(),gain]))


func _physics_process(dt: float) -> void:
	moment += 1
	if not portraits:
		Driver.tick(moment-ZERO,_input)
	super(dt)
	if moment==0 and not sound.unlocked:
		sound.start()
	if moment>=0 and moment<LENGTH and not portraits:
		var p := game.actor.position
		logbook.append([moment,game.stage,game.floor_id,p.x,p.y,p.z,game.ready_to_work,game.clock,game.falls,sound.decks.diesel.volume_db])


func frame(p: Vector3, target: Vector3, lens: float) -> void:
	camera.position = p
	camera.look_at(target)
	camera.fov = lens


func orbit(subject: Vector3,yaw: float,tilt: float,d: float,lens: float,shift := 0.) -> void:
	var arm := Vector3(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))
	var side := Vector3(cos(yaw),0.,-sin(yaw))
	var center := subject-side*shift*d*tan(deg_to_rad(lens*.5))
	frame(subject+arm*d,center,lens)


func poster(i: int) -> void:
	var body := game.actor.global_position
	if get_window().size.y>get_window().size.x:
		var yaw: float = [2.07,2.53,2.811,-2.648,-2.254,1.1,-.515,-.136][i%8]
		var distance: float = [2.182,2.71,3.30,3.99][i/8]
		var height: float = [1.453,1.351,1.143,.924][i/8]
		orbit(body+Vector3.UP*height,yaw,.032,distance,36.,0.)
	elif i<8:
		var yaw: float = [2.16,2.5,2.94,-2.75,1.86,1.36,.71,-.72][i]
		orbit(body+Vector3.UP*1.03,yaw,.056,3.34,36.,.777)
	elif i<16:
		var yaw: float = [2.08,2.54,2.91,-2.15,1.61,1.06,.531,-.26][i-8]
		orbit(body+Vector3.UP*1.44,yaw,.01,2.04,33.,.808)
	elif i<24:
		var yaw: float = [-1.31,-.92,-.663,.61,.928,1.45,1.75,2.195][i-16]
		orbit(Vector3(0.,2.53,-7.64),yaw,.147,31.,36.,.46)
	else:
		var yaw: float = [-.39,-.502,-.62,-.74,2.355,2.694,2.811,-2.383][i-24]
		orbit(body+Vector3.UP*1.28,yaw,-.054,2.637,33.,.77)


func shot(k: int, t: float) -> void:
	var actor := game.actor.get_global_transform_interpolated().origin
	match k:
		0:
			orbit(Vector3(0.,2.38,-8.1),1.11+t*.21,.236-t*.113,48.-11.*t,39.,.12)
		1:
			orbit(Vector3(-42.3,4.08,-61.85),.581+t*.24,.078+.035*t,43.3-6.6*t,32.4)
		2:
			orbit(Vector3(11.92,.01,-15.8),1.5+.51*t,.09+.181*t,6.55-.78*t,34.,-.549)
		3:
			orbit(actor+Vector3.UP*1.435,2.07+.722*t,-.027+.078*t,2.536-.39*t,31.,.553)
		4:
			orbit(Vector3(-2.79,1.024,-1.96),-.876+.249*t,.260-.022*t,13.14-2.146*t,34.)
		5:
			var height := exp(-pow((t-.641)/.191,2.))
			frame(Vector3(3.124-.149*t,1.46+.707*t,8.06-8.69*t),Vector3(.12,.981+.993*height,6.05-8.22*smoothstep(.12,.955,t)),51.5)
		6:
			orbit(Vector3(1.923,1.091,-2.645-t*5.87),1.02-.25*t,.762-.164*t,8.38,39.)
		7:
			frame(Vector3(9.66-2.54*t,2.65+1.99*t,-8.18-5.74*t),Vector3(.72,1.335,-10.72-5.51*t),43.)
		8:
			orbit(Vector3(-.03,5.31+1.43*t,-19.46),.161+.90*t,.073-.193*t,11.29-1.32*t,38.)
		9:
			orbit(Vector3(.0,2.27,-8.31),.87+t*.32,.144+t*.23,27.53+17.43*t,43.)


func _process(dt: float) -> void:
	super(dt)
	if completed or moment<0:
		return
	game.port.wharf.set_shader_parameter("hero",Vector3(0.,100.,0.))
	if portraits:
		var sample := moment/4
		if sample<32:
			poster(sample)
			if moment%4==3:
				host.lake_frame = sample
			return
	elif moment<LENGTH:
		var k := 0
		while moment >= CUTS[k+1]:
			k += 1
		shot(k,float(moment-CUTS[k])/(CUTS[k+1]-CUTS[k]))
		host.lake_frame = moment
		return
	host.lake_log = JSON.stringify([game.stage,game.falls,game.recalls,game.jumps,effects,logbook])
	completed = true
