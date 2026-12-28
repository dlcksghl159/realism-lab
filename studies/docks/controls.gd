extends SceneTree
## Exercise the controller without reading or writing a player's save file.
const Helm = preload("res://src/helm.gd")
var checks := 0
var errors := 0


func check(value: bool, detail: String) -> void:
	checks += 1
	if not value:
		printerr("Failed ",detail)
		errors += 1


func _initialize() -> void:
	var map := Helm.new()
	check(map.bind("jump",KEY_Q).is_empty(),"free key")
	check(map.bind_pad("jump",JOY_BUTTON_RIGHT_SHOULDER).is_empty(),"free button")
	var keys := map.keys.duplicate()
	var buttons := map.buttons.duplicate()
	var ok := {"keys":keys,"buttons":buttons,"best":15.77,"assisted_best":10.45,"swap":true}
	for raw in [null,4,"bad profile",[],false]:
		map.read_profile(raw)
		check(map.keys==keys and map.buttons==buttons,"ignore non-dictionary")
	for invalid in [KEY_J,KEY_P,KEY_UP,KEY_W,KEY_ESCAPE,KEY_TAB,-1,0]:
		check(not map.bind("jump",invalid).is_empty() and map.keys==keys,"reserved or conflicting key")
	for invalid in [JOY_BUTTON_B,JOY_BUTTON_START,JOY_BUTTON_DPAD_UP,JOY_BUTTON_X,-1,98]:
		check(not map.bind_pad("jump",invalid).is_empty() and map.buttons==buttons,"reserved or conflicting button")
	check(not map.bind("cheat",KEY_Z).is_empty(),"unknown action")
	check(not map.bind_pad("up",JOY_BUTTON_LEFT_STICK).is_empty(),"unknown button action")
	for table in ["keys","buttons"]:
		for bad in [false,[],null,{},{"jump":22},"text"]:
			var data := ok.duplicate(true)
			data[table] = bad
			malformed(data,table,ok)
		for bad in [1.2, -1, 1e22, 0x80000000, NAN, INF, -INF, "83", true, {}, null, []]:
			var data := ok.duplicate(true)
			data[table].jump = bad
			malformed(data,table,ok)
		var alias := ok.duplicate(true)
		alias[table].jump = alias[table].use
		malformed(alias,table,ok)
		var missing := ok.duplicate(true)
		missing[table].erase("jump")
		missing[table]["spurious"] = 90
		malformed(missing,table,ok)
	for value in [true,0,-1,86400.,1e7,INF,NAN,{},null,"9"]:
		var fresh := Helm.new()
		fresh.read_profile({"best":value,"assisted_best":value,"sound":0,"guide":"false","swap":[]})
		check(fresh.best==0. and fresh.assisted_best==0.,"ignore invalid record")
		check(fresh.options.guide and fresh.options.sound and not fresh.options.swap,"settings require booleans")
	var restored := Helm.new()
	restored.read_profile(JSON.parse_string(JSON.stringify(ok)))
	check(restored.keys==keys and restored.buttons==buttons,"settings round trip")
	check(is_equal_approx(restored.best,15.77) and is_equal_approx(restored.assisted_best,10.45) and restored.options.swap,"independent scores and sides")
	restored.press("key","jump")
	restored.press("pad","jump")
	check(restored.take("jump") and not restored.take("jump"),"one edge across two sources")
	restored.held.erase("key")
	restored.press("key","jump")
	check(not restored.take("jump"),"another device is still holding the action")
	restored.clear()
	check(restored.edges.is_empty() and restored.move()==Vector2.ZERO,"clear buffered inputs")
	for i in 31:
		var v := Vector2.from_angle(float(i))
		check(Helm.deadzone(v*.2)==Vector2.ZERO,"dead zone")
		check(Helm.deadzone(v*1.3).is_equal_approx(v),"radial limit")
	print("Farwater controls ",checks," checks, ",errors," errors")
	quit(1 if errors else 0)


func malformed(data: Dictionary, table: String, original: Dictionary) -> void:
	var fresh := Helm.new()
	fresh.read_profile(data)
	var expected_keys: Dictionary = Helm.DEFAULTS if table=="keys" else original.keys
	var expected_buttons: Dictionary = Helm.PAD_DEFAULTS if table=="buttons" else original.buttons
	check(fresh.keys==expected_keys and fresh.buttons==expected_buttons,"discard only the broken table")
	check(fresh.options.swap and is_equal_approx(fresh.best,15.77),"preserve other fields")
