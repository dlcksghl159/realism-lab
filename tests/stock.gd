extends SceneTree

const Stock = preload("res://stock.gd")


func _init() -> void:
	for bad in [
		[[], []], [[1], [[]]], [[1], [[1]]], [[1], [[0,0]]], [[1.5], []],
		[[0], [[false]]], [[-1], []], [[9007199254740991,1], []],
		[[1], [[-1]]], [[3], [0]], [[1,1,1,1,1,1,1,1,1,1,1,1,1], []]
	]:
		if not Stock.check_stock(bad[0],bad[1]).has("error"):
			quit(2)
			return
	var fp := FileAccess.open("res://cases.jsonl",FileAccess.READ)
	var out := FileAccess.open("res://report.jsonl",FileAccess.WRITE)
	var count := 0
	while not fp.eof_reached():
		var line := fp.get_line()
		if line.is_empty():
			continue
		var row: Array = JSON.parse_string(line)
		# JSON numbers reach Godot as floats. These fixtures contain only small integers.
		var stock: Array = row[0].map(func(k):return int(k))
		var orders: Array = []
		for request in row[1]:
			orders.append(request.map(func(k):return int(k)))
		out.store_line(JSON.stringify(Stock.check_stock(stock,orders)))
		count += 1
	fp.close()
	out.close()
	print("STOCK ",count)
	quit()
