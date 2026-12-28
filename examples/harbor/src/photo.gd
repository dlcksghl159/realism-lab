extends RefCounted
## An orbit rig for the paused game. No actor, collision or objective edits.
const SUBJECTS := ["Deckhand","Tender","Crane","Beacon","Lake rescue","Channel","Basin"]
var pick := 0
var target := Vector3.ZERO
var angle := 0.
var tilt := .16
var reach := 6.
var lens := 48.
var before := Transform3D.IDENTITY
var before_fov := 55.
var hidden := false
var taking := false
var drag := -1
var held := {}
var touch_start := Vector2.ZERO
var moved := false
var tip := ""
var hold := 0.
var ready := false


func open(hud: Control) -> void:
	before = hud.camera.global_transform
	before_fov = hud.camera.fov
	hidden = false
	taking = false
	hold = 0.
	reset_input()
	hud.game.port.wharf.set_shader_parameter("hero",Vector3(0.,100.,0.))
	frame(hud,0)


func reset_input() -> void:
	held.clear()
	drag = -1
	ready = false


func close(hud: Control) -> void:
	hud.camera.global_transform = before
	hud.camera.fov = before_fov
	hud.game.port.wharf.set_shader_parameter("hero",hud.game.actor.global_position)
	reset_input()


func frame(hud: Control, index: int) -> void:
	pick = posmod(index,SUBJECTS.size())
	var decks: Array = hud.game.port.surfaces
	var setups := [
		[hud.game.actor.global_position+Vector3.UP*1.05,2.51+hud.game.actor.facing,.06,3.71,35.],
		[decks[1].global_position+Vector3(.0,.83,.0),-.83,.205,12.53,38.],
		[decks[2].global_position+Vector3.UP*2.79,1.02,.081,14.41,46.],
		[Vector3(-.04,3.38,-19.36),-.71,.098,15.86,38.],
		[Vector3(-42.3,4.66,-61.85),.761,.081,38.78,34.5],
		[Vector3(-.9,.85,-5.24),-1.112,.43,29.85,47.],
		[Vector3(0.,4.74,-6.7),1.02,.175,56.11,59.]
	]
	var setup: Array = setups[pick]
	target = setup[0]
	angle = setup[1]
	tilt = setup[2]
	reach = setup[3]
	lens = setup[4]
	adjust(hud,Vector2.ZERO,0.)


func adjust(hud: Control, offset: Vector2, zoom: float) -> void:
	angle = wrapf(angle-offset.x,-PI,PI)
	var low := asin(clampf((-.61-target.y)/reach,-.9,0.))
	tilt = clampf(tilt+offset.y*(-1. if hud.helm.options.invert else 1.),low,1.405)
	lens = clampf(lens*exp(zoom),12.,84.)
	var arm := Vector3(sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt))
	hud.camera.global_position = target+reach*arm
	hud.camera.look_at(target)
	var ratio: float = hud.get_viewport_rect().size.aspect()
	var full := maxf(1.,minf(1.98,1.14/ratio)) if pick else 1.
	hud.camera.fov = minf(96.,rad_to_deg(2.*atan(tan(deg_to_rad(lens)*.5)*full)))


func update(hud: Control,dt: float) -> void:
	hold = maxf(0.,hold-dt)
	if taking:
		return
	var side := int(held.has(KEY_RIGHT))-int(held.has(KEY_LEFT))
	var up := int(held.has(KEY_DOWN))-int(held.has(KEY_UP))
	var zoom := float(held.has(KEY_S))-float(held.has(KEY_W))
	var stick := Vector2(side,up)
	if ready:
		stick += hud.helm.axes(true)
		zoom += hud.helm.axes().y
	elif hud.helm.axes(true).is_zero_approx() and hud.helm.axes().is_zero_approx():
		ready = true
	adjust(hud,stick*dt*1.49,zoom*dt*1.3)


func save(hud: Control) -> void:
	# Drop the controls for the next complete frame before reading the viewport.
	taking = true
	hud.queue_redraw()
	await RenderingServer.frame_post_draw
	if not is_instance_valid(hud):
		return
	var image := hud.get_viewport().get_texture().get_image()
	var slug: String = SUBJECTS[pick].to_lower().replace(" ","-")
	var filename: String = "Farwater-"+slug+"-"+str(int(Time.get_unix_time_from_system()*1000))+".png"
	tip = "Could not capture this frame"
	if image and not image.is_empty():
		if OS.has_feature("web"):
			JavaScriptBridge.download_buffer(image.save_png_to_buffer(),filename,"image/png")
			tip = "PNG sent to your browser"
		else:
			var path := OS.get_system_dir(OS.SYSTEM_DIR_PICTURES)
			if not path.is_empty() and image.save_png(path.path_join(filename)) == OK:
				tip = "Saved to Pictures"
	hold = 3.1
	taking = false
	hidden = false


func act(hud: Control, what: String) -> void:
	match what:
		"back": hud.back()
		"prev": frame(hud,pick-1)
		"next": frame(hud,pick+1)
		"wide": adjust(hud,Vector2.ZERO,.135)
		"tele": adjust(hud,Vector2.ZERO,-.135)
		"save": save(hud)
		"hide": hidden = not hidden


func pointer(hud: Control, id: int, point: Vector2, pressed: bool, canceled := false) -> void:
	if pressed and not canceled:
		if drag != -1:
			return
		var key: String = "" if hidden else hud.hit(point)
		if key:
			act(hud,key)
			return
		drag = id
		touch_start = point
		moved = false
	elif drag == id:
		drag = -1
		if hidden and not moved and not canceled:
			hidden = false


func handle(hud: Control, event: InputEvent) -> void:
	if taking:
		return
	if event is InputEventKey:
		if event.echo:
			return
		var k: int = event.physical_keycode
		if not event.pressed:
			held.erase(k)
			return
		hud.helm.scheme = hud.Helm.Scheme.KEYS
		match k:
			KEY_ESCAPE,KEY_P: act(hud,"back")
			KEY_SPACE,KEY_H: act(hud,"hide")
			KEY_Q: act(hud,"prev")
			KEY_E: act(hud,"next")
			KEY_F: act(hud,"save")
			KEY_LEFT,KEY_RIGHT,KEY_UP,KEY_DOWN,KEY_W,KEY_S: held[k] = true
	elif event is InputEventJoypadButton and event.pressed:
		hud.helm.scheme = hud.Helm.Scheme.PAD
		hud.helm.pad = event.device
		match event.button_index:
			JOY_BUTTON_B,JOY_BUTTON_START: act(hud,"back")
			JOY_BUTTON_LEFT_SHOULDER,JOY_BUTTON_DPAD_LEFT: act(hud,"prev")
			JOY_BUTTON_RIGHT_SHOULDER,JOY_BUTTON_DPAD_RIGHT: act(hud,"next")
			JOY_BUTTON_X: act(hud,"save")
			JOY_BUTTON_A: act(hud,"hide")
	elif event is InputEventMouseButton:
		if event.button_index==MOUSE_BUTTON_LEFT:
			pointer(hud,-2,event.position,event.pressed)
		elif event.pressed and event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
			act(hud,"tele" if event.button_index==MOUSE_BUTTON_WHEEL_UP else "wide")
	elif event is InputEventScreenTouch:
		hud.helm.scheme = hud.Helm.Scheme.TOUCH
		pointer(hud,event.index,event.position,event.pressed,event.canceled)
	elif (event is InputEventMouseMotion and drag==-2) or (event is InputEventScreenDrag and drag==event.index):
		moved = moved or touch_start.distance_to(event.position)>4.
		adjust(hud,event.relative/hud.units*.0054,0.)

func key(hud: Control, id: String, text: String, box: Rect2, strong := false) -> void:
	hud.bind(id,box)
	hud.ink(box,hud.SIGNAL if strong else hud.TINT,8.)
	hud.label(text,box.get_center(),20,hud.INK if strong else hud.WHITE,false,1,box.size.x-12.)


func paint(hud: Control) -> void:
	if hidden or taking:
		return
	var m: float = hud.margin
	var room: float = hud.bounds.x-2.*m
	var a := 62.
	var compact := room<670.
	var width := minf(room,651.)
	var y: float = hud.bounds.y-m-a
	var left: float = (hud.bounds.x-width)*.5
	var gap := 7.
	var previous := 61. if compact else 95.
	var middle := width-2.*(previous+a)-4.*gap
	key(hud,"prev","Prev",Rect2(left,y,previous,a))
	left += previous+gap
	var bar := Rect2(left,y,middle,a)
	hud.ink(bar,hud.TINT,9.)
	hud.label(SUBJECTS[pick].to_upper(),bar.get_center()-Vector2(0,11),23,hud.WHITE,true,1,middle-12.)
	hud.label(str(roundi(hud.camera.fov))+"°  /  "+str(pick+1)+" of "+str(SUBJECTS.size()),bar.get_center()+Vector2(0,15),16,hud.FAINT,false,1)
	left += middle+gap
	key(hud,"next","Next",Rect2(left,y,previous,a))
	left += previous+gap
	key(hud,"wide","−",Rect2(left,y,a,a))
	key(hud,"tele","+",Rect2(left+a+gap,y,a,a))
	key(hud,"back","Back",Rect2(m,m,91.,a))
	key(hud,"hide","Hide",Rect2(m+room-245.,m,96.,a))
	key(hud,"save","Save PNG",Rect2(m+room-142.,m,142.,a),true)
	var help := "Drag or use arrows to orbit    /    W S zoom    /    Q E switch    /    Space hides    /    F saves"
	if hud.pad:
		help = "Right stick orbits    /    Left zooms    /    LB RB switch    /    A hides    /    X saves    /    B exits"
	elif hud.touch:
		help = "Drag to orbit. Tap to restore hidden controls."
	elif compact:
		help = "Arrows orbit. Space hides. F saves."
	if hold>0.:
		help = tip
	var cap := minf(room,hud.text_face.get_string_size(help,HORIZONTAL_ALIGNMENT_LEFT,-1,16).x+36.)
	var band := Rect2((hud.bounds.x-cap)*.5,y-47.,cap,39.)
	hud.ink(band,hud.TINT,5.)
	hud.label(help,band.get_center(),16,hud.WHITE,false,1,cap-22.)
