extends SceneTree
## Spawns the same rigid assembly under a displaced game actor. No blending tests here.

const Helper = preload("res://rigid_player.gd")
var actor: Node3D
var rig: Node
var player: AnimationPlayer
var resets: Helper
var nodes: Array[Node3D] = []
var points: Array[Vector3] = []
var fixture: Dictionary
var home: String
var start: Transform3D


func _initialize() -> void:
	call_deferred("run")


func open(key: String) -> void:
	rig = Helper.from_file(home.path_join(key + ".glb"),120.0)
	actor.add_child(rig)
	player = rig.find_children("*","AnimationPlayer",true,false)[0]
	resets = Helper.new(rig,player)
	nodes.clear()
	points.clear()
	for a in fixture["marks"]:
		nodes.append(rig.find_child(a[0],true,false))
		points.append(Vector3(a[1],a[2],a[3])*0.01)


func start_clip(k: String, at: float) -> void:
	player.play(k,0.0)
	player.seek(at * player.current_animation_length,true,true)


func sample() -> Array:
	var pose := []
	for j in nodes.size():
		pose.append(nodes[j].to_global(points[j]))
	return pose


func three() -> Array:
	var first := sample()
	player.seek(0.125 * player.current_animation_length,true,true)
	var middle := sample()
	player.seek(player.current_animation_length,true,true)
	return [first,middle,sample()]


func compare(a: Array, b: Array) -> Array:
	var out := []
	for j in a.size():
		var row := []
		for k in a[j].size():
			row.append(roundi(a[j][k].distance_to(b[j][k])*1e9))
		out.append(row)
	return out


func run() -> void:
	home = OS.get_cmdline_user_args()[0]
	fixture = JSON.parse_string(FileAccess.get_file_as_string(home.path_join("markers.json")))
	actor = Node3D.new()
	root.add_child(actor)
	start = Transform3D(Basis(Vector3.UP,0.7),Vector3(1.25,0.32,-1.866))
	actor.transform = start
	var result := []
	for tag in fixture["models"]:
		var fresh := {}
		for target in fixture["clips"]:
			open(tag)
			start_clip(target[0],0.0)
			fresh[target[0]]=three()
			rig.free()
		for src in fixture["clips"]:
			for dst in fixture["clips"]:
				for t in [0.37,1.0]:
					for rule in ["direct","stop","restore"]:
						open(tag)
						start_clip(src[0],t)
						var prior := sample()
						var previous := player.current_animation
						var time := player.current_animation_position
						var skipped := not resets.restart("missing")
						var stable := skipped and previous == player.current_animation and time == player.current_animation_position and prior == sample()
						if rule == "stop":
							player.stop(true)
						if rule == "restore":
							if not resets.restart(dst[0]):
								push_error("Could not restart")
								quit(2)
								return
						else:
							start_clip(dst[0],0)
						var readings := compare(three(), fresh[dst[0]])
						result.append([tag, src[0], dst[0], t, rule, actor.transform==start, stable, readings])
						rig.free()
		print("Read switches through ",tag)
	var file := FileAccess.open(home.path_join("switch.json"),FileAccess.WRITE)
	file.store_string(JSON.stringify(result))
	file.close()
	quit(0)
