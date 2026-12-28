extends "res://src/panel.gd"
## The menu owns the input stream until it hands control back explicitly.

signal command(id: String)

const PLAY := ""
const PAUSE := "Paused"
const PHOTO := "Photo mode"
const SETUP := "Options"
const MAPPING := "Controls"
const FINISH := "Beacon lit"
const SETTINGS := {
	"sound":"Sound effects",
	"mirror":"Water reflections",
	"simple":"Steady camera",
	"invert":"Invert vertical look",
	"guide":"Guidance",
	"assist":"Automatic use"
}
const TIPS := {
	"sound":"Waves, engines, footsteps and signals.",
	"mirror":"Switch off the extra camera for lighter rendering.",
	"simple":"Keep a fixed camera distance and skip the victory pan.",
	"invert":"Reverse up and down when looking around.",
	"guide":"Show the marker and hints for the next move.",
	"assist":"Use each station as soon as you reach it."
}
const MENU := {
	"play":"Resume", "controls":"Controls", "options":"Options", "photo":"Photo mode",
	"recover":"Return to checkpoint", "again":"Restart crossing"
}
var page := PLAY
var focus := 0
var choices: Array = []
var capture := ""
var warning := ""
var record := false
var photo := preload("res://src/photo.gd").new()

func change(next: String, cursor := 0) -> void:
	if page == PHOTO:
		photo.close(self)
	page = next
	capture = ""
	warning = ""
	focus = cursor
	helm.clear()
	areas.clear()
	match next:
		PLAY: choices = []
		PAUSE: choices = MENU.keys()
		PHOTO:
			choices = []
			photo.open(self)
		SETUP: choices = SETTINGS.keys()+["back"]
		MAPPING: choices = Helm.DEFAULTS.keys()+["reset","back"]
		FINISH: choices = ["retry"]
	command.emit("mode")
	queue_redraw()


func back() -> void:
	if capture:
		capture = ""
		warning = ""
	elif page in [MAPPING,SETUP]:
		change(PAUSE,1 if page == MAPPING else 2)
	elif page == PHOTO:
		change(PAUSE,MENU.keys().find("photo"))
	elif page == PAUSE:
		change(PLAY)


func write_profile() -> void:
	if not helm.save():
		warning = "Changes only apply until you close the game."


func select(id: String) -> void:
	if id.is_empty() or not choices.has(id):
		return
	focus = choices.find(id)
	warning = ""
	if id == "back":
		back()
	elif page == MAPPING:
		if id == "reset":
			helm.keys = Helm.DEFAULTS.duplicate()
			capture = ""
			write_profile()
		else:
			capture = id
	elif page == SETUP:
		helm.options[id] = not helm.options[id]
		write_profile()
		command.emit("setup")
	else:
		match id:
			"photo": change(PHOTO)
			"controls": change(MAPPING)
			"options": change(SETUP)
			"recover","again","retry","play":
				change(PLAY)
				command.emit(id)


func keymap(event: InputEventKey) -> void:
	if event.physical_keycode == KEY_ESCAPE:
		back()
		return
	warning = helm.bind(capture,event.physical_keycode)
	if not warning:
		capture = ""
		write_profile()


func menu_event(event: InputEvent) -> void:
	if page == PHOTO:
		photo.handle(self,event)
		return
	if event is InputEventKey and event.pressed and not event.echo:
		helm.scheme = Helm.Scheme.KEYS
		if capture:
			keymap(event)
			return
		match event.physical_keycode:
			KEY_ESCAPE,KEY_P: back()
			KEY_ENTER,KEY_SPACE,KEY_KP_ENTER: select(choices[focus])
			KEY_UP,KEY_W: shift(-1)
			KEY_DOWN,KEY_S: shift(1)
			KEY_LEFT,KEY_A: shift(-1,true)
			KEY_RIGHT,KEY_D: shift(1,true)
	elif event is InputEventJoypadButton and event.pressed:
		helm.scheme = Helm.Scheme.PAD
		helm.pad = event.device
		match event.button_index:
			JOY_BUTTON_START,JOY_BUTTON_B: back()
			JOY_BUTTON_A: select(choices[focus])
			JOY_BUTTON_DPAD_UP: shift(-1)
			JOY_BUTTON_DPAD_DOWN: shift(1)
			JOY_BUTTON_DPAD_LEFT: shift(-1,true)
			JOY_BUTTON_DPAD_RIGHT: shift(1,true)
	elif event is InputEventMouseMotion:
		var item := choices.find(hit(event.position))
		if item >= 0 and not capture:
			focus = item
	elif event is InputEventScreenTouch and event.pressed:
		helm.scheme = Helm.Scheme.TOUCH
		select(hit(event.position))
	elif event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		select(hit(event.position))


func shift(step: int, side := false) -> void:
	if (page == MAPPING or (page == SETUP and bounds.y < 635. and not narrow)) and not side:
		step *= 2
	focus = posmod(focus+step,choices.size())
	capture = ""
	warning = ""


func button(at: Vector2, size_px: Vector2, id: String, value: String, right := "", alt := false) -> void:
	var button_rect := Rect2(at,size_px)
	bind(id,button_rect)
	var lit: bool = choices[focus] == id
	if capture:
		lit = id == capture
	var paint := INK if lit else WHITE
	ink(button_rect,SIGNAL if lit else LAYER,7.)
	var m := button_rect.get_center().y
	var width := size_px.x-34.
	if alt or right:
		width -= 65.
	label(value,Vector2(at.x+17.,m),19,paint,false,0,width)
	if alt:
		var on := right == "On"
		var sign_color := paint if lit else (LIT if on else FAINT)
		label(right,Vector2(button_rect.end.x-41.,m),18,sign_color,false,2)
		draw_circle(Vector2(button_rect.end.x-24.,m),7.,sign_color,on,-1. if on else 2.,true)
	elif right:
		badge(right,Vector2(button_rect.end.x-44.,m),65.,32.)
	else:
		var chevron := Vector2(button_rect.end.x-28.,m)
		stroke([chevron+Vector2(-3,-5),chevron+Vector2(3,0),chevron+Vector2(-3,5)],paint,2.6)


func menu() -> void:
	if page == PHOTO:
		photo.paint(self)
		return
	var complete := page == FINISH
	var short := bounds.y < 635.
	var device := "Touch" if touch else ("Gamepad" if pad else "Keyboard")
	var wide := short and not narrow and page==SETUP
	var w := minf(bounds.x-2.*margin,694. if wide else (635. if page==MAPPING else 504.))
	var h := minf(bounds.y-2.*margin,434. if complete else (598. if page==PAUSE else 655.))
	var center := bounds*.5
	if complete and not narrow:
		center.x = w*.5+margin*1.44
	elif complete and bounds.y >= h+221.:
		center.y = bounds.y-margin-h*.5
	var origin := (center-Vector2(w,h)*.5).round()
	ink(Rect2(Vector2.ZERO,bounds),Color(INK,.14 if complete else .51))
	ink(Rect2(origin,Vector2(w,h)),Color("091820f8"),21.)
	ink(Rect2(origin,Vector2(w,.0068*h)),SIGNAL)
	var x := origin.x+25.
	var header := 77. if short else 106.
	var width := w-50.
	label("FARWATER   /   03" if complete else "FARWATER",Vector2(x,origin.y+23.),15,SIGNAL,true)
	label(page.to_upper(),Vector2(x,origin.y+(.67*header)),45 if short else 54,WHITE,true)
	if not complete:
		label(device,Vector2(x+width,origin.y+25.),16,FAINT,false,2)
	var y := origin.y+header
	if complete:
		var score := timer(game.clock)
		label(score,Vector2(x,y+47),80,SIGNAL,true)
		label("Personal best" if record else "Best   "+timer(helm.best),Vector2(x,y+109),20,LIT)
		ink(Rect2(Vector2(x,y+136),Vector2(width,1)),RIM)
		var results := [game.jumps,game.falls,game.recalls]
		for n in 3:
			var at := Vector2(x+width*float(n)/3.,y+165.)
			label(str(results[n]),at,33,WHITE,true)
			label(["Jumps","Falls","Recalls"][n],at+Vector2(0,32),17,FAINT)
		button(Vector2(x,origin.y+h-89.),Vector2(width,62.),"retry","Cross again")
		return
	var footer := 62. if page == PAUSE else 78.
	if page == MAPPING:
		var line := "Select an action to rebind. Arrow keys also move."
		var extra := "Look with I J K L or drag. Press P to pause."
		if touch:
			line = "Move on the left. Drag on the right to look."
			extra = "Tap Jump or Use. Pause to return to a checkpoint."
		elif pad:
			line = "Sticks move and look. A jumps. X uses."
			extra = "Y aims. Hold LB to walk. Back recalls. Start pauses."
		if capture:
			line = "Press a key for "+Helm.NAMES[capture]+"."
			extra = "Escape cancels. P and I J K L are reserved."
		label(line,Vector2(x,origin.y+h-51),17,WHITE,false,0,width)
		label(warning if warning else extra,Vector2(x,origin.y+h-27),16,SIGNAL if warning else FAINT,false,0,width)
		var row := (h-header-footer)/6.
		var col := (width-8.)*.5
		for i in 10:
			var id: String = choices[i]
			var at := Vector2(x+(i%2)*(col+8.),y+(i/2)*row)
			if id == "reset":
				button(at,Vector2(col,row-5.),id,"Defaults")
			else:
				button(at,Vector2(col,row-5.),id,Helm.NAMES[id],"..." if capture==id else helm.label(id,true))
		button(Vector2(x,y+row*5.),Vector2(width,row-5.),"back","Back")
		return
	var item_h := (h-header-footer)/(4 if wide else choices.size())
	for i in choices.size():
		var id: String = choices[i]
		var at := Vector2(x,y+i*item_h)
		var box := Vector2(width,item_h-6.)
		if wide:
			at.y = y+(i/2)*item_h
			if id!="back":
				box.x = (width-9.)*.5
				at.x += (i%2)*(box.x+9.)
		if page == PAUSE:
			button(at,box,id,MENU[id])
		elif id == "back":
			button(at,box,id,"Back")
		else:
			button(at,box,id,SETTINGS[id],"On" if helm.options[id] else "Off",true)
	var help := "Get the cell, charge it and light the beacon."
	if page == SETUP:
		help = TIPS.get(choices[focus],"Return to the pause menu.")
	label(warning if warning else help,Vector2(x,origin.y+h-footer*.52),17,FAINT,false,0,width)
