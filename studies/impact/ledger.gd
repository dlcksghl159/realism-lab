extends SceneTree

const Ledger = preload("res://strike_ledger.gd")


func basics() -> bool:
	var l = Ledger.new()
	var log: Array[Vector4i] = []
	var hi = 2147483647
	var spans = [Ledger.Span.new(2, hi, hi, 0, hi, 3, hi), Ledger.Span.new(2, 2, 0, 6, 4, 0, 10)]
	if l.step(2, 5, spans, log) or log.size() != 0:
		return false
	spans.pop_back()
	if not l.step(0, 4, spans, log) or log.size() != 1 or log[0].x != 3:
		return false
	if l.step(3, 5, spans, log) or log.size() != 1:
		return false
	if not l.step(4, 5, spans, log) or log.size() != 0:
		return false
	spans.append(Ledger.Span.new(0, hi, 0, 5, 7, 0, hi))
	if not l.step(5, hi, spans, log) or log.size() != 1 or not l.stopped:
		return false
	if l.step(hi, hi, spans, log):
		return false
	var fresh = Ledger.new()
	return fresh.step(0, hi, spans, log) and log.size() == 2 and fresh.stopped


func numbers(line: String) -> PackedInt32Array:
	var out := PackedInt32Array()
	for field in line.split(" ", false):
		out.append(field.to_int())
	return out


func read() -> bool:
	var source = FileAccess.open("res://in.txt", FileAccess.READ)
	var output = FileAccess.open("res://out.txt", FileAccess.WRITE)
	var schedule = numbers(source.get_line())
	while source.get_position() < source.get_length():
		var a = numbers(source.get_line())
		var stop = mini(a[1], a[2])
		var list = []
		for k in range(4, a.size(), 7):
			list.append(
				Ledger.Span.new(a[k], a[k + 1], a[k + 2], a[k + 3], a[k + 4], a[k + 5], a[k + 6])
			)
		if list.size() != a[3]:
			return false
		for i in range(1, schedule.size(), 2):
			for order in 2:
				list.reverse()
				var t = a[0]
				var period = schedule[i]
				var edge = schedule[i + 1] if schedule[i + 1] > 0 else period
				var ledger = Ledger.new()
				var result: Array[Vector4i] = []
				while t < stop and not ledger.stopped:
					if edge > t:
						var limit = mini(stop, edge)
						if not ledger.step(t, limit, list, result):
							return false
						for e: Vector4i in result:
							output.store_string("%d %d %d %d " % [e.x, e.y, e.z, e.w])
						t = limit
					edge += period
				output.store_line("-1")
	output.close()
	source.close()
	return true


func _initialize():
	if not basics() or not read():
		push_error("Ledger check failed")
		quit(1)
		return
	quit(0)
