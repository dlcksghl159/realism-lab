extends RefCounted
## One stream of action edges, independent of OS auto-repeat. Pointer owners
## are fixed on press, so a held thumb can never slide into a second action.

enum Scheme { KEYS, PAD, TOUCH }
const DEFAULTS := {
	"up":KEY_W, "left":KEY_A, "down":KEY_S, "right":KEY_D, "jump":KEY_SPACE,
	"use":KEY_E, "home":KEY_C, "return":KEY_R, "slow":KEY_SHIFT
}
const NAMES := {
	"up":"Forward", "left":"Left", "down":"Back", "right":"Right", "jump":"Jump",
	"use":"Use", "home":"Aim ahead", "return":"Checkpoint", "slow":"Walk"
}
const PAD_DEFAULTS := {
	"jump":JOY_BUTTON_A, "use":JOY_BUTTON_X, "home":JOY_BUTTON_Y,
	"return":JOY_BUTTON_BACK, "slow":JOY_BUTTON_LEFT_SHOULDER
}
const GLYPHS := {
	JOY_BUTTON_A:"A", JOY_BUTTON_X:"X", JOY_BUTTON_Y:"Y",
	JOY_BUTTON_BACK:"Back", JOY_BUTTON_LEFT_SHOULDER:"LB",
	JOY_BUTTON_RIGHT_SHOULDER:"RB", JOY_BUTTON_LEFT_STICK:"L3", JOY_BUTTON_RIGHT_STICK:"R3"
}
const EXTRA := {KEY_UP:"up", KEY_DOWN:"down", KEY_LEFT:"left", KEY_RIGHT:"right"}
const SAVE := "user://crossing.json"
var scheme := Scheme.KEYS
var keys: Dictionary = DEFAULTS.duplicate()
var buttons: Dictionary = PAD_DEFAULTS.duplicate()
var options := {
	"sound":true, "simple":false, "mirror":true, "guide":true, "invert":false, "assist":false, "swap":false
}
var audio_device := true
var held := {}
var edges := {}
var owners := {}
var stick_at := Vector2.ZERO
var thumb := Vector2.ZERO
var drag := Vector2.ZERO
var pad := -1
var waiting := false
var best := 0.0
var assisted_best := 0.0
var mouse := false


func _init() -> void:
	if DisplayServer.is_touchscreen_available():
		scheme = Scheme.TOUCH
	var ids := Input.get_connected_joypads()
	if not ids.is_empty():
		pad = ids[0]


static func deadzone(v: Vector2, margin := .206) -> Vector2:
	var gain := clampf((v.length()-margin)/(1.-margin),0.,1.)
	return v.normalized()*gain


static func allowed(k: int) -> bool:
	if k == KEY_SHIFT or k == KEY_SPACE:
		return true
	if k >= KEY_0 and k <= KEY_9:
		return true
	return k >= KEY_A and k <= KEY_Z and k not in [KEY_P,KEY_I,KEY_J,KEY_K,KEY_L]


func bind(action: String, k: int) -> String:
	if not DEFAULTS.has(action) or not allowed(k):
		return "Try A–Z, 0–9, Shift or Space. Keep P and I J K L free."
	for key in keys:
		if key != action and keys[key] == k:
			return "Already used for "+NAMES[key]+". Pick another key."
	keys[action] = k
	return ""


func bind_pad(action: String, k: int) -> String:
	if not PAD_DEFAULTS.has(action) or not GLYPHS.has(k):
		return "Use A, X, Y, LB, RB, L3, R3 or Back."
	for key in buttons:
		if key != action and buttons[key] == k:
			return "Already used for "+NAMES[key]+". Try another."
	buttons[action] = k
	return ""


static func bindings(table: Variant, defaults: Dictionary, controller: bool) -> Dictionary:
	var fallback := defaults.duplicate()
	if not table is Dictionary or table.size()!=defaults.size():
		return fallback
	var fresh := {}
	for action in defaults:
		var item = table.get(action)
		if not (item is float or item is int) or not is_finite(item):
			return fallback
		if item<0 or item>0x7fffffff or item!=floorf(item):
			return fallback
		var code := int(item)
		var valid := GLYPHS.has(code) if controller else allowed(code)
		if not valid or fresh.values().has(code):
			return fallback
		fresh[action] = code
	return fresh


func read_profile(profile: Variant) -> void:
	if not profile is Dictionary:
		return
	for setting in options:
		if profile.get(setting) is bool:
			options[setting] = profile[setting]
	for key in ["best","assisted_best"]:
		var score = profile.get(key)
		if (score is float or score is int) and is_finite(score) and score>0. and score<86400.:
			if key=="best":
				best = score
			else:
				assisted_best = score
	keys = bindings(profile.get("keys"),DEFAULTS,false)
	buttons = bindings(profile.get("buttons"),PAD_DEFAULTS,true)


func web_profile():
	if not OS.has_feature("web"):
		return null
	# A stock Web export has no launcher. Use Godot storage in that case.
	var page = JavaScriptBridge.get_interface("window")
	if page and page.hasOwnProperty("farwaterProfile"):
		return page.farwaterProfile
	return null


func restore() -> void:
	var browser = web_profile()
	if browser:
		var text = browser.read()
		if text is String and text.length()<=8192:
			read_profile(JSON.parse_string(text))
			return
	if not FileAccess.file_exists(SAVE):
		return
	var file := FileAccess.open(SAVE,FileAccess.READ)
	if file == null or file.get_length() > 8192:
		return
	read_profile(JSON.parse_string(file.get_as_text()))


func save() -> bool:
	var profile := options.duplicate()
	profile["keys"] = keys
	profile["buttons"] = buttons
	profile["assisted_best"] = assisted_best
	profile["best"] = best
	var text := JSON.stringify(profile)
	var browser = web_profile()
	if browser and browser.store(text):
		return true
	var file := FileAccess.open(SAVE,FileAccess.WRITE)
	if not file:
		return false
	file.store_string(text)
	file.close()
	if OS.has_feature("web"):
		JavaScriptBridge.force_fs_sync()
		return OS.is_userfs_persistent()
	return true


func label(action: String, keyboard := false) -> String:
	if not keyboard and scheme == Scheme.PAD:
		return GLYPHS.get(buttons.get(action,-1),"Stick")
	var code: int = keys[action]
	if code == KEY_SHIFT:
		return "Shift"
	if code == KEY_SPACE:
		return "Space"
	var local := code if DisplayServer.get_name() in ["headless","web","Web"] else DisplayServer.keyboard_get_keycode_from_physical(code)
	return OS.get_keycode_string(local if local else code)


func clear() -> void:
	held.clear()
	edges.clear()
	owners.clear()
	thumb = Vector2.ZERO
	drag = Vector2.ZERO
	waiting = true
	mouse = false


func press(source: String, action: String) -> void:
	if not held.values().has(action):
		edges[action] = true
	held[source] = action


func take(action: String) -> bool:
	return edges.erase(action)


func joystick(device: int, connected: bool) -> void:
	if connected:
		if pad < 0:
			pad = device
	elif device == pad:
		clear()
		pad = -1
		if scheme == Scheme.PAD:
			scheme = Scheme.TOUCH if DisplayServer.is_touchscreen_available() else Scheme.KEYS


func axes(right := false) -> Vector2:
	if pad < 0 or scheme!=Scheme.PAD:
		return Vector2.ZERO
	var x := JOY_AXIS_RIGHT_X if right else JOY_AXIS_LEFT_X
	var y := JOY_AXIS_RIGHT_Y if right else JOY_AXIS_LEFT_Y
	return deadzone(Vector2(Input.get_joy_axis(pad,x),Input.get_joy_axis(pad,y)))


func process(event: InputEvent) -> void:
	if event is InputEventKey and not event.echo:
		var k: int = event.physical_keycode
		var id := str(k)
		if not event.pressed:
			held.erase(id)
			return
		scheme = Scheme.KEYS
		var name = EXTRA.get(k,keys.find_key(k))
		if name:
			press(id,name)
		elif k in [KEY_I,KEY_J,KEY_K,KEY_L]:
			press(id,{"I":"tiltUp","J":"panLeft","K":"tiltDown","L":"panRight"}[String.chr(k)])
	elif event is InputEventJoypadButton:
		var code: int = event.button_index
		var id := "pad"+str(event.device)+"/"+str(code)
		if event.pressed:
			if event.device != pad:
				clear()
			pad = event.device
			scheme = Scheme.PAD
			var action = buttons.find_key(code)
			if action:
				press(id,action)
		else:
			held.erase(id)
	elif event is InputEventJoypadMotion and absf(event.axis_value)>.32 and event.axis <= JOY_AXIS_RIGHT_Y:
		if pad == -1:
			pad = event.device
		if pad == event.device:
			scheme = Scheme.PAD
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		mouse = event.pressed
		if mouse:
			scheme = Scheme.KEYS
	elif event is InputEventMouseMotion and mouse:
		drag += event.relative*.0043


func touch(event: InputEventScreenTouch, position: Vector2, action: String) -> void:
	scheme = Scheme.TOUCH
	var i := event.index
	var id := "touch"+str(i)
	if event.pressed and not event.canceled:
		if action in ["move","look"] and owners.values().has(action):
			return
		owners[i] = action
		if action == "move":
			stick_at = position
		elif action != "look":
			press(id,action)
	else:
		if owners.get(i) == "move":
			thumb = Vector2.ZERO
		held.erase(id)
		owners.erase(i)


func motion(event: InputEventScreenDrag, units: float) -> void:
	var action = owners.get(event.index)
	if action == "move":
		thumb = (event.position/units-stick_at).limit_length(61.)
	elif action == "look":
		drag += event.relative/units*.0068


func digital(negative: String, positive: String) -> float:
	return float(held.values().has(positive))-float(held.values().has(negative))


func move() -> Vector2:
	var keys_move := Vector2(digital("left","right"),digital("up","down"))
	if not waiting:
		keys_move += axes()
	return (keys_move+deadzone(thumb/61.,.094)).limit_length()


func turn(dt: float) -> Vector2:
	var turn_keys := Vector2(digital("panLeft","panRight"),digital("tiltUp","tiltDown"))
	if waiting:
		if axes().is_zero_approx() and axes(true).is_zero_approx():
			waiting = false
	else:
		turn_keys += axes(true)
	var input := drag+turn_keys.limit_length()*Vector2(2.69,1.78)*dt
	drag = Vector2.ZERO
	return input
