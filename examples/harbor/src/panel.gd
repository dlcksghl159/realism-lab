extends Control
## A small canvas shared by the deck HUD and the menus. All layout is in
## local units. Keep hit targets and text in the same transform.

const Helm = preload("res://src/helm.gd")
const Crossing = preload("res://src/crossing.gd")
const Tracker = preload("res://src/tracker.gd")
const BAR := preload("res://art/barlow.woff2")
const SANS := preload("res://art/instrument.woff2")
const WHITE := Color("fff8e8")
const FAINT := Color("c9d9d7")
const SIGNAL := Color("ffbe42")
const LIT := Color("6bffcd")
const INK := Color("0a1a21")
const TINT := Color("0a1a21ed")
const LAYER := Color("173038")
const RIM := Color("507078")

var game: Crossing
var camera: Tracker
var helm: Helm
var text_face: FontVariation
var units := 1.0
var density := 1.
var bounds: Vector2
var margin := 25.
var narrow := false
var touch := false
var pad := false
var areas := {}
var avoid: Array[Rect2] = []


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if OS.has_feature("web"):
		var browser = JavaScriptBridge.get_interface("window")
		if browser:
			density = maxf(1.,float(browser.devicePixelRatio))
	text_face = FontVariation.new()
	text_face.base_font = SANS
	text_face.variation_opentype = {"wght":630.0}


func layout() -> void:
	var pixels := Vector2(get_window().size)
	units = maxf(1.,.854*size.x*density/maxf(pixels.x,1.))
	units = minf(units, minf(size.x/470.,size.y/560.))
	bounds = size/units
	narrow = bounds.x < 738.
	margin = 19. if narrow or bounds.y < 649. else 29.
	touch = helm.scheme == Helm.Scheme.TOUCH
	pad = helm.scheme == Helm.Scheme.PAD
	areas.clear()
	avoid.clear()
	draw_set_transform(Vector2.ZERO,0.,Vector2.ONE*units)


func bind(id: String, area: Rect2, block := true) -> void:
	areas[id] = area
	if block:
		avoid.append(area)


func hit(screen: Vector2) -> String:
	for id in areas:
		var zone: Rect2 = areas[id]
		if areas.has("pause") and id in ["jump","home","use"]:
			if zone.get_center().distance_to(screen/units)<=zone.size.x*.5:
				return id
		elif zone.has_point(screen/units):
			return id
	return ""


static func timer(t: float) -> String:
	var n := int(t*100.)
	return "%02d:%02d.%02d"%[n/6000,(n/100)%60,n%100]


func ink(rect: Rect2, color: Color, corner := 0.) -> void:
	if corner < .1:
		draw_rect(rect,color)
		return
	var p := rect.position
	var q := rect.end
	draw_colored_polygon(PackedVector2Array([
		p,Vector2(q.x,p.y),q-Vector2(0,corner),q-Vector2(corner,0),Vector2(p.x,q.y)
	]),color)


func label(s: String, at: Vector2, pixels := 18, color := WHITE, big := false, align := 0, cap := -1.) -> void:
	var face: Font = BAR if big else text_face
	var w := face.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,pixels).x
	if cap > 0. and w > cap:
		pixels = maxi(12,int(pixels*cap/w))
		w = face.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,pixels).x
	at.x -= w*.5*align
	at.y += (face.get_ascent(pixels)-face.get_descent(pixels))*.5
	draw_string(face,at.round(),s,HORIZONTAL_ALIGNMENT_LEFT,-1,pixels,color,3,TextServer.DIRECTION_AUTO,TextServer.ORIENTATION_HORIZONTAL,2.0)


func stroke(points: Array, color: Color, width := 2.0) -> void:
	draw_polyline(PackedVector2Array(points),color,width,true)


func tick(at: Vector2, size_px: float, color: Color) -> void:
	stroke([at+Vector2(-.49,0)*size_px,at+Vector2(-.16,.34)*size_px,at+Vector2(.51,-.42)*size_px],color,size_px*.146)


func icon(stage: int, c: Vector2, r: float, paint: Color) -> void:
	if stage == 0:
		ink(Rect2(c-Vector2(.7,.64)*r,Vector2(1.4,1.52)*r),paint)
		ink(Rect2(c-Vector2(.36,.907)*r,Vector2(.72,.33)*r),paint)
		ink(Rect2(c+Vector2(-.443,.357)*r,Vector2(.886,.24)*r),INK)
	elif stage == 1:
		var line := PackedVector2Array()
		for p in [Vector2(.02,-.98),Vector2(-.729,.105),Vector2(-.086,.105),Vector2(-.26,1.),Vector2(.77,-.211),Vector2(.166,-.211),Vector2(.503,-.98)]:
			line.append(c+p*r)
		draw_colored_polygon(line,paint)
	else:
		var top := c-Vector2(0,.36*r)
		ink(Rect2(c+Vector2(-.342,.012)*r,Vector2(.684,.881)*r),paint)
		ink(Rect2(c+Vector2(-.536,.695)*r,Vector2(1.072,.198)*r),paint)
		draw_circle(top,r*.3,paint,true,-1,true)
		for sign_x in [-1.,1.]:
			var far := top+Vector2(r*sign_x,0.)
			draw_colored_polygon(PackedVector2Array([top+Vector2(.42*r*sign_x,0.),far+Vector2(0.,-.38*r),far+Vector2(0.,.38*r)]),paint)


func badge(s: String, c: Vector2, w: float, h: float, fill := WHITE) -> void:
	var rect := Rect2(c-Vector2(w,h)*.5,Vector2(w,h))
	ink(rect,fill,4)
	label(s,c,roundi(h*.58),INK,false,1,w-8.)
