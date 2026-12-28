extends RefCounted
## Optional local observation for automated checks. No event injection or networking.
var browser
var frames := 0


func open() -> bool:
	if not OS.has_feature("web"):
		return false
	var page = JavaScriptBridge.get_interface("window")
	if not page:
		return false
	var search := "&"+String(page.location.search).trim_prefix("?")+"&"
	if not search.contains("&trace=1&"):
		return false
	browser = page
	return true


static func xyz(a: Vector3) -> Array:
	return [a.x,a.y,a.z]


static func xy(a: Vector2) -> Array:
	return [a.x,a.y]


static func area(a: Rect2, bounds: Vector2) -> Array:
	return [a.position.x/bounds.x,a.position.y/bounds.y,a.size.x/bounds.x,a.size.y/bounds.y]


func observe(root: Node) -> void:
	var hud = root.hud
	if hud.bounds.x<=0. or hud.bounds.y<=0.:
		return
	frames += 1
	var game = root.game
	var input = root.helm
	var camera = root.camera
	var areas := {}
	for name in hud.areas:
		areas[name] = area(hud.areas[name],hud.bounds)
	var choice: String = hud.choices[hud.focus] if hud.choices else ""
	var target: Array = xyz(game.port.port(game.stage)) if game.stage < 3 else []
	var obstacles := []
	for region in hud.avoid:
		obstacles.append(area(region,hud.bounds))
	browser.realismTrace = JSON.stringify({
		"units":"m, +Y up, forward at yaw 0 is -Z. Rects = fractional x,y,w,h from top left.",
		"tick":root.ticks,"frame":frames,"stage":game.stage,"ready":game.ready_to_work,
		"floor":game.floor_id,"goal":target,"body":xyz(game.actor.position),
		"yaw":camera.yaw,"eye":xyz(camera.position),"fov":camera.fov,
		"jumps":game.jumps,"falls":game.falls,"recalls":game.recalls,
		"wet":game.wet>0.,"seconds":game.clock,"on":game.active,"splits":game.splits,
		"photo":hud.photo.pick,"hidden":hud.photo.hidden,"page":hud.page,"focus":choice,"capture":hud.capture,"warning":hud.warning,
		"notice":hud.message if hud.hold>0. else "",
		"buttons":areas,"marker":area(hud.marker_box,hud.bounds),"avoid":obstacles,
		"anchor":xy(hud.pointer),"link":hud.show_link,"display":xy(hud.bounds),"hudScale":hud.units,
		"device":["keyboard","pad","touch"][input.scheme],"pad":input.pad,
		"keys":input.keys,"bindings":input.buttons,"assisted":game.assisted,"autoBest":input.assisted_best,"held":input.held.values(),"touch":input.owners.values(),
		"stick":xy(input.thumb),"options":input.options,"best":input.best,
		"mirror":xy(root.world.mirror.size),"pixels":xy(root.get_window().size),
		"msaa":root.get_viewport().msaa_3d,"driver":AudioServer.get_driver_name(),"focused":root.focused,"frozen":root.world.locked,"muted":root.sound.stopped or not root.sound.available
	})
