extends "res://src/menu.gd"
## Diegetic numbers, a single world cue and a context action.
## Avoid the character and the active controls when laying out the marker.

const Bearing = preload("res://src/bearing.gd")
const Waypoint = preload("res://src/waypoint.gd")
const JOBS := ["TAKE THE CELL", "CHARGE THE CELL", "LIGHT THE BEACON"]
const PLACES := ["TENDER","GENERATOR","BEACON"]
const VERBS := ["Take", "Charge", "Light"]
const ARRIVAL := ["Board the tender", "Jump to the crane", "Reach the far pier"]
const CLOSE := ["Move to the cell", "Find the charger", "Find the switch"]
var elapsed := 0.
var message := ""
var hold := 0.
var marker_box := Rect2()
var last_centre := Vector2.INF
var last_bounds := Vector2.ZERO
var last_device := -1
var last_task := -1
var show_link := false
var hero_box := Rect2()
var pointer := Vector2.ZERO
var flash := 0.


func signal_job(kind: String) -> void:
	match kind:
		"take","charge":
			message = "CELL SECURED" if kind=="take" else "CELL CHARGED"
			flash = 1.
			hold = 1.65
		"far":
			message = "Get closer to the "+["cell","charger","switch"][game.stage]
			hold = 1.24
		"splash":
			message = "Overboard"
			hold = .44
		"return":
			message = "Back at the "+["pier","tender","crane"][game.stage]
			hold = 1.15
		"light":
			var best: float = helm.assisted_best if game.assisted else helm.best
			record = best<=0. or game.clock<best
			if record:
				if game.assisted:
					helm.assisted_best = game.clock
				else:
					helm.best = game.clock
				write_profile()


func _process(dt: float) -> void:
	if page == PHOTO:
		photo.update(self,dt)
	if page == PLAY:
		elapsed += dt
		hold = maxf(0.,hold-dt)
		flash = maxf(0.,flash-dt)
	queue_redraw()


func _draw() -> void:
	if not is_instance_valid(game):
		return
	layout()
	marker_box = Rect2()
	pointer = Vector2.ZERO
	show_link = false
	if page or not helm.options.guide or game.ready_to_work or game.wet>0. or game.stage>=3:
		last_centre = Vector2.INF
	if page:
		menu()
		return
	if game.stage >= 3:
		return
	status()
	if touch:
		pointers()
	else:
		strip()
	var actor := game.actor.get_global_transform_interpolated().origin
	var foot := camera.unproject_position(actor)/units
	var top := camera.unproject_position(actor+Vector3.UP*1.91)/units
	var half := maxf(29.,absf(foot.y-top.y)*.253)
	hero_box = Rect2(top.x-half,minf(foot.y,top.y)-7.,half*2.,absf(foot.y-top.y)+17.)
	avoid.append(hero_box)
	if game.wet > 0.:
		ink(Rect2(Vector2.ZERO,bounds),Color(.016,.077,.111,.41))
	if not game.ready_to_work and hold > 0. and (touch or game.active):
		notice()
	if helm.options.guide and not game.ready_to_work and game.wet <= 0.:
		marker()


func status() -> void:
	var origin := Vector2(margin,margin)
	var stage := game.stage
	var cue: String = CLOSE[stage] if game.here else ARRIVAL[stage]
	if game.ready_to_work:
		cue = "Ready" if touch else helm.label("use")+"   /   "+VERBS[stage]
	var w := 272. if narrow else 305.
	var job := Rect2(origin,Vector2(w,81.))
	ink(job,TINT,13.)
	ink(Rect2(origin,Vector2(5.,81.)),SIGNAL)
	var num := origin+Vector2(43.,36.)
	label("0"+str(stage+1),num,46,SIGNAL,true,1)
	for j in 3:
		var section := Rect2(num+Vector2(-22.+j*16.,24.),Vector2(12.,4.))
		ink(section,LIT if j<stage else (SIGNAL if j==stage else RIM))
	var at := origin+Vector2(81.,28.)
	label(JOBS[stage],at,29 if narrow else 31,WHITE,true,0,w-91.)
	label(cue,at+Vector2(0.,31.),18,LIT if game.ready_to_work else FAINT,false,0,w-91.)
	avoid.append(job)
	var edge := bounds.x-margin
	var side := 73. if touch else 59.
	var button_rect := Rect2(edge-side,margin,side,side)
	var middle := button_rect.get_center()
	ink(button_rect,TINT,10.)
	for shift_x in [-1.,1.]:
		ink(Rect2(middle+Vector2(shift_x*5.-2.5,-10.),Vector2(5.,20.)),WHITE)
	bind("pause",button_rect)
	if edge-side-w-2.*margin > 140.:
		var time := Rect2(edge-side-143.,margin,135.,side)
		ink(time,TINT,8.)
		label(timer(game.clock),time.get_center(),30,WHITE,true,1)
		avoid.append(time)


func notice() -> void:
	var msg_width := text_face.get_string_size(message,HORIZONTAL_ALIGNMENT_LEFT,-1,18).x+59.
	var h := bounds.y-72. if not touch else 136.
	var card := Rect2((bounds.x-msg_width)*.5,h-23.,msg_width,46.)
	ink(card,TINT,8.)
	if flash > 0.:
		tick(card.position+Vector2(20,23),16.,LIT)
	label(message,card.get_center()+Vector2(5,0),18,WHITE,false,1)
	avoid.append(card)


func strip() -> void:
	var h := bounds.y-56.
	if game.ready_to_work:
		var box := Rect2(bounds.x*.5-106.,h-36.,212.,65.)
		var fill := SIGNAL
		ink(box,fill,11.)
		var key := helm.label("use")
		var width := maxf(42.,text_face.get_string_size(key,HORIZONTAL_ALIGNMENT_LEFT,-1,19).x+16.)
		var mid := box.get_center()
		ink(Rect2(mid-Vector2(92,21.),Vector2(width,42.)),INK,5)
		label(key,mid+Vector2(-92.+width*.5,0),19,WHITE,false,1)
		label(VERBS[game.stage].to_upper(),mid+Vector2(10+width*.5,0),30,INK,true,1)
		avoid.append(box)
		return
	if hold > 0. and game.active:
		return
	if not helm.options.guide:
		return
	if game.active and game.clock > 14.:
		return
	var items := []
	var move := " ".join([helm.label("up"),helm.label("left"),helm.label("down"),helm.label("right")])
	if not game.active:
		items = [["Stick" if pad else move,"Move"],[helm.label("jump"),"Jump"],[helm.label("use"),"Use"],["Start" if pad else "P","Menu"]]
	elif game.floor_id <= game.stage:
		items = [[helm.label("jump"),"Jump the gap"],[helm.label("home"),"Aim ahead"]]
	else:
		items = [[helm.label("use"),VERBS[game.stage]+" at the marker"]]
	var lengths := []
	var total := 10.
	for item in items:
		var key := maxf(30.,text_face.get_string_size(item[0],HORIZONTAL_ALIGNMENT_LEFT,-1,18).x+14.)
		var width := text_face.get_string_size(item[1],HORIZONTAL_ALIGNMENT_LEFT,-1,17).x+key+33.
		lengths.append(Vector2(key,width))
		total += width
	if total > bounds.x-2.*margin:
		total -= lengths.back().y
		items.pop_back()
	if total > bounds.x-2.*margin:
		return
	var row := Rect2((bounds.x-total)*.5,h-26.,total,55.)
	ink(row,TINT,10.)
	avoid.append(row)
	var x := row.position.x+15.
	for i in items.size():
		var key: float = lengths[i].x
		badge(items[i][0],Vector2(x+key*.5,h+1),key,30.)
		label(items[i][1],Vector2(x+key+10.,h+1),17)
		x += lengths[i].y


func pointers() -> void:
	var stick := Vector2(margin+92.,bounds.y-margin-95.)
	if helm.options.swap:
		stick.x = bounds.x-stick.x
	if helm.owners.values().has("move"):
		stick = helm.stick_at
	draw_circle(stick,77.,Color(INK,.54),true,-1.,true)
	draw_circle(stick,76.,Color(WHITE,.78),false,2.6,true)
	draw_circle(stick+helm.thumb,34.,Color(WHITE,.9),true,-1.,true)
	avoid.append(Rect2(stick-Vector2(81.,81.),Vector2(162.,162.)))
	var origin := bounds-Vector2(margin+71.,margin+77.)
	for key in ["jump","use","home"]:
		var is_use: bool = key=="use"
		var c := origin
		var r := 66.
		var value := "JUMP"
		if is_use:
			c += Vector2(-97.,-113.)
			r = 54.
			value = VERBS[game.stage].to_upper() if game.ready_to_work else "USE"
		elif key == "home":
			c += Vector2(29.,-178.)
			r = 38.
			value = "AIM"
		if helm.options.swap:
			c.x = bounds.x-c.x
		var lit: bool = (is_use and game.ready_to_work) or helm.held.values().has(key)
		draw_circle(c,r,SIGNAL if lit else Color(INK,.78),true,-1.,true)
		draw_circle(c,r-2.,SIGNAL if lit else WHITE,false,3.,true)
		label(value,c,28 if key=="jump" else 23,INK if lit else WHITE,true,1,r*1.74)
		bind(key,Rect2(c-Vector2.ONE*r,Vector2.ONE*2.*r))


func marker() -> void:
	var stage := game.stage
	var at := game.port.port(stage,true)+Vector3.UP*(1.574 if stage==0 else 1.147)
	var pos := Bearing.project(camera,at,bounds)
	var target := Vector2(pos.x,pos.y)
	var dir := Vector2(pos.z,pos.w)
	var clipped := not dir.is_zero_approx()
	if last_task!=stage or last_bounds!=bounds or last_device!=helm.scheme:
		last_centre = Vector2.INF
	var c := Waypoint.place(bounds,target,clipped,avoid,last_centre)
	last_centre = c
	last_task = stage
	last_bounds = bounds
	last_device = helm.scheme
	pointer = target
	if not c.is_finite():
		return
	var radius := 29.
	marker_box = Rect2(c-Vector2.ONE*39.,Vector2.ONE*78.)
	show_link = not clipped and c.distance_to(target)>radius and Waypoint.clear_link(c,target,avoid)
	if not clipped and c.distance_to(target)>radius and not show_link:
		dir = c.direction_to(target)
	if not dir.is_zero_approx():
		var tip := c+dir*34.
		var v := dir.orthogonal()*10.
		draw_colored_polygon(PackedVector2Array([tip+dir*5.,tip-dir*8.+v,tip-dir*8.-v]),SIGNAL)
	elif show_link:
		draw_line(c,target,INK,5.,true)
		draw_line(c,target,SIGNAL,2.3,true)
		draw_circle(target,5.,INK,true,-1.,true)
		draw_circle(target,3.,SIGNAL,true,-1.,true)
	var points := PackedVector2Array([c+Vector2.UP*radius,c+Vector2.RIGHT*radius,c+Vector2.DOWN*radius,c+Vector2.LEFT*radius,c+Vector2.UP*radius])
	draw_colored_polygon(points.slice(0,4),INK)
	draw_polyline(points,INK,7.,true)
	draw_polyline(points,SIGNAL,3.5,true)
	icon(stage,c,12.8,SIGNAL)
