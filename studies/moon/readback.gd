extends SceneTree
## Runtime GLB import, fresh loads and transitions. Results use millimetres.

var out: FileAccess
var fixture: Dictionary
var report := []
var home: String

func _initialize() -> void:
	call_deferred("run")

func open_model(path: String, rate: int) -> Node:
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	var err := doc.append_from_file(path, state)
	if err != OK:
		push_error("Failed to parse " + path + " " + error_string(err))
		return null
	var model := doc.generate_scene(state, float(rate), false, true)
	root.add_child(model)
	return model

func sample(pieces: Array[Node3D], marks: Array[Vector3]) -> void:
	var row := PackedFloat32Array()
	for j in pieces.size():
		var v := pieces[j].to_global(marks[j]) * 1000.0
		row.append(v.x)
		row.append(v.y)
		row.append(v.z)
	out.store_buffer(row.to_byte_array())

func at(player: AnimationPlayer, seconds: float) -> void:
	player.seek(seconds, true, true)

func take(model: Node, tag: String, rate: int, clip: String, n: int, then: String) -> bool:
	var players := model.find_children("*", "AnimationPlayer", true, false)
	if players.size() != 1:
		push_error("Missing animation player")
		return false
	var player: AnimationPlayer = players[0]
	var pieces: Array[Node3D] = []
	var marks: Array[Vector3] = []
	for mark in fixture["marks"]:
		var target := model.find_child(mark[0], true, false) as Node3D
		if not target:
			push_error("Missing node " + str(mark[0]))
			return false
		pieces.append(target)
		marks.append(Vector3(mark[1], mark[2], mark[3]) * 0.01)
	if not player.has_animation(clip):
		push_error("Missing clip " + clip)
		return false
	var anim := player.get_animation(clip)
	var keys := 0
	for j in anim.get_track_count():
		keys += anim.track_get_key_count(j)
	report.append([tag,rate,clip,anim.length,anim.get_track_count(),keys,then])
	player.play(clip,0.0)
	for i in n:
		at(player,float(i)/240.0)
		sample(pieces,marks)
	if not then.is_empty():
		player.play(then,0.0)
		at(player,0)
		sample(pieces,marks)
	return true

func run() -> void:
	home = OS.get_cmdline_user_args()[0]
	fixture = JSON.parse_string(FileAccess.get_file_as_string(home.path_join("markers.json")))
	out = FileAccess.open(home.path_join("probes.bin"),FileAccess.WRITE)
	for tag in fixture["models"]:
		for rate in fixture["rates"]:
			for src in fixture["clips"]:
				var model := open_model(home.path_join(tag + ".glb"),int(rate))
				if not model or not take(model,tag,int(rate),src[0],int(src[1]),src[2]):
					quit(1)
					return
				model.free()
	out.close()
	var log_file := FileAccess.open(home.path_join("reader.json"),FileAccess.WRITE)
	log_file.store_string(JSON.stringify({"version":Engine.get_version_info()["string"],"runs":report},"",true,true))
	log_file.close()
	print("Read ",report.size()," animations.")
	quit(0)
