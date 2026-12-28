extends RefCounted
## Read one of the self-contained models and preserve both animations.
const Tracks = preload("res://skin_tracks.gd")


static func open(file: String) -> Dictionary:
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	var data := FileAccess.get_file_as_bytes(file)
	if data.is_empty() or doc.append_from_buffer(data, "", state) != OK:
		return {}
	var scene := doc.generate_scene(state)
	if scene == null:
		return {}
	var players := scene.find_children("*", "AnimationPlayer", true, false)
	if players.size() == 1:
		var player := players.front() as AnimationPlayer
		var library := restore(state, player)
		if library and player.add_animation_library("Source", library) == OK:
			var names: Array[String] = []
			for item in state.json.animations:
				names.append(item.name)
			return {"scene": scene, "player": player, "clips": names}
	scene.free()
	return {}


static func restore(state: GLTFState, player: AnimationPlayer) -> AnimationLibrary:
	var library := AnimationLibrary.new()
	for i in state.json.animations.size():
		var key: StringName = state.json.animations[i].name
		if not player.has_animation(key):
			return null
		var anim := Tracks.restore(state, player.get_animation(key), i)
		if anim == null or library.add_animation(key, anim) != OK:
			return null
	return library
