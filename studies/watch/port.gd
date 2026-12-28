extends SceneTree

const Memory = preload("res://track_xz.gd")
const MODES := ["idle", "track", "search", "investigate"]


func _initialize() -> void:
	var input := FileAccess.open("res://in.txt", FileAccess.READ)
	var output := FileAccess.open("res://out.txt", FileAccess.WRITE)
	var agent
	while input.get_position() < input.get_length():
		var row := input.get_line().split(" ", false)
		if row.is_empty():
			continue
		if row[0].to_int() > 0:
			agent = Memory.new(row[0].to_int(), row[1].to_int())
		var cues := []
		for i in row[4].to_int():
			var j := 5 + i * 6
			cues.append({
				"round": row[j].to_int(), "at": row[j+1].to_int(), "id": row[j+2].to_int(),
				"kind": "sight" if row[j+3] == "1" else "noise",
				"point": Vector2i(row[j+4].to_int(), row[j+5].to_int())
			})
		var result: Dictionary = agent.step(row[2].to_int(), row[3].to_int(), cues)
		if result.is_empty():
			quit(1)
			return
		if result.mode == "idle":
			output.store_line("0 0 0 0 0 0 0")
		else:
			var s: Dictionary = result.source
			output.store_line("%d %d %d %d %d %d %d" % [
				MODES.find(result.mode), s.round, s.at, s.id,
				int(s.kind == "sight"), result.goal.x, result.goal.y
			])
	output.close()
	input.close()
	quit()
