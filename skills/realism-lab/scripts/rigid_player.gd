extends RefCounted
## Hard restarts for an imported rigid Node3D hierarchy, Godot 4.8.
## Capture an owned model below the gameplay transform. Only poses are restored.
## Keep external controllers, cameras, physics and independently animated objects outside it.

var _player: AnimationPlayer
var _nodes: Array[Node3D] = []
var _bind: Array[Transform3D] = []


func _init(model: Node, player: AnimationPlayer) -> void:
	_player = player
	_remember(model)


func _remember(node: Node) -> void:
	if node is Node3D:
		_nodes.append(node)
		_bind.append(node.transform)
	for child in node.get_children():
		_remember(child)


func restart(clip: StringName) -> bool:
	if not is_instance_valid(_player) or not _player.has_animation(clip):
		return false
	for part in _nodes:
		if not is_instance_valid(part):
			return false
	_player.stop(true)
	for i in _nodes.size():
		_nodes[i].transform = _bind[i]
	_player.play(clip, 0.0)
	_player.seek(0.0, true, true)
	return true


static func from_file(path: String, samples_per_second: float) -> Node:
	## Use a trusted local GLB. Attach the returned node to your own scene tree.
	if not is_finite(samples_per_second) or samples_per_second <= 0.0:
		return null
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	if doc.append_from_file(path, state) != OK:
		return null
	return doc.generate_scene(state, samples_per_second, false, true)
