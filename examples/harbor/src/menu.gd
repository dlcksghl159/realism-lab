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
		MAPPING:
			match helm.scheme:
				Helm.Scheme.PAD: choices = Helm.PAD_DEFAULTS.keys()+["reset","back"]
				Helm.Scheme.TOUCH: choices = ["swap","assist","back"]
				_: choices = Helm.DEFAULTS.keys()+["reset","back"]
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
		if id in ["swap","assist"]:
			helm.options[id] = not helm.options[id]
			write_profile()
			command.emit("setup")
		elif id == "reset":
			if helm.scheme==Helm.Scheme.PAD:
				helm.buttons = Helm.PAD_DEFAULTS.duplicate()
			else:
				helm.keys = Helm.DEFAULTS.duplicate()
			capture = ""
			write_profile()
		else:
			capture = id
	elif page == SETUP:
		if id=="sound" and not helm.audio_device:
			warning = "This browser has no audio output."
			return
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


func use_device(scheme: Helm.Scheme) -> bool:
	var switch := helm.scheme!=scheme and page==MAPPING
	helm.scheme = scheme
	if switch:
		change(MAPPING)
	return switch


func menu_event(event: InputEvent) -> void:
	if page == PHOTO:
		photo.handle(self,event)
		return
	if event is InputEventKey and event.pressed and not event.echo:
		if use_device(Helm.Scheme.KEYS) and event.physical_keycode not in [KEY_P,KEY_ESCAPE]:
			return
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
		helm.pad = event.device
		if use_device(Helm.Scheme.PAD) and event.button_index not in [JOY_BUTTON_B,JOY_BUTTON_START]:
			return
		if capture:
			if event.button_index in [JOY_BUTTON_B,JOY_BUTTON_START]:
				back()
			else:
				warning = helm.bind_pad(capture,event.button_index)
				if not warning:
					capture = ""
					write_profile()
			return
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
		if not use_device(Helm.Scheme.TOUCH):
			select(hit(event.position))
	elif event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		if not use_device(Helm.Scheme.KEYS):
			select(hit(event.position))


func shift(step: int, side := false) -> void:
	var pair := (page==MAPPING and helm.scheme!=Helm.Scheme.TOUCH) or (page in [SETUP,PAUSE] and bounds.y<635. and not narrow)
	if pair:
		var back_row := choices.size()-1 if page!=PAUSE else -1
		if side:
			if focus!=back_row:
				focus = focus+1 if focus%2==0 else focus-1
		elif back_row<0:
			focus = posmod(focus+step*2,choices.size())
		elif focus==back_row:
			focus = 0 if step>0 else back_row-2
		else:
			focus += step*2
			if focus<0 or focus>=back_row:
				focus = back_row
	else:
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
	var wide := short and not narrow and page in [SETUP,PAUSE]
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
		var best: float = helm.assisted_best if game.assisted else helm.best
		var line := "Personal best" if record else "Best   "+timer(best)
		if game.assisted:
			line += "   /   Automatic use"
		label(line,Vector2(x,y+109),20,LIT,false,0,width)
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
		if touch:
			handed(origin,h,x,y,width)
			return
		var line := "Select an action to rebind. Arrow keys also move."
		var extra := "Look with I J K L or drag. Press P to pause."
		if pad:
			line = "Select an action with A. Press B to go back."
			extra = "Left stick moves. Right looks. Start pauses."
		if capture:
			line = "Press a "+("button" if pad else "key")+" for "+Helm.NAMES[capture]+"."
			extra = "B cancels. Menu controls stay fixed." if pad else "Escape cancels. P and I J K L are reserved."
		label(line,Vector2(x,origin.y+h-51),17,WHITE,false,0,width)
		label(warning if warning else extra,Vector2(x,origin.y+h-27),16,SIGNAL if warning else FAINT,false,0,width)
		var rows := 4 if pad else 6
		var row := (h-header-footer)/rows
		var col := (width-8.)*.5
		for i in choices.size()-1:
			var id: String = choices[i]
			var at := Vector2(x+(i%2)*(col+8.),y+(i/2)*row)
			if id == "reset":
				button(at,Vector2(col,row-5.),id,"Defaults")
			else:
				button(at,Vector2(col,row-5.),id,Helm.NAMES[id],"..." if capture==id else helm.label(id))
		button(Vector2(x,y+row*(rows-1)),Vector2(width,row-5.),"back","Cancel" if capture else "Back")
		return
	var wide_rows := 3 if page==PAUSE else 4
	var item_h := (h-header-footer)/(wide_rows if wide else choices.size())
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
		elif id=="sound" and not helm.audio_device:
			button(at,box,id,"Audio unavailable","Off",true)
		else:
			button(at,box,id,SETTINGS[id],"On" if helm.options[id] else "Off",true)
	var help := "Get the cell, charge it and light the beacon."
	if page == SETUP:
		help = TIPS.get(choices[focus],"Return to the pause menu.")
	label(warning if warning else help,Vector2(x,origin.y+h-footer*.52),17,FAINT,false,0,width)

func handed(origin: Vector2,h: float,x: float,y: float,width: float) -> void:
	var flipped: bool = helm.options.swap
	var move := "right" if flipped else "left"
	var look := "left" if flipped else "right"
	var row := (h-(y-origin.y)-61.)/5.
	var left := Vector2(x,y)
	var size_ui := Vector2(width,row-7.)
	button(left,size_ui,"swap","Swap sides","On" if flipped else "Off",true)
	button(left+Vector2(0,row),size_ui,"assist","Automatic use","On" if helm.options.assist else "Off",true)
	var notes := [
		"Move   /   Drag on the "+move+". A short drag walks.",
		"Look    /   Drag on the "+look+". Aim faces the route.",
		"Jump to each deck. Tap Use at the gold prompt."
	]
	for j in notes.size():
		label(notes[j],Vector2(x+4.,y+row*(2.35+j*.59)),17,WHITE,false,0,width-8.)
	button(left+Vector2(0,row*4.),size_ui,"back","Back")
	label(warning if warning else "Return to a checkpoint from the pause menu.",Vector2(x,origin.y+h-34.),16,SIGNAL if warning else FAINT,false,0,width)
