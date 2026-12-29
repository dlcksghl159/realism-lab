# Godot 4. One unit per ticket. Example check_stock([1,1], [[0,1]]).
# Each spare value assumes no other removal. Recheck after a bundle.
# Use Arrays of ints. Invalid data returns a dictionary with an error key.
extends RefCounted


static func _tighter(row: Dictionary, other: Dictionary) -> bool:
	return (
		other.is_empty()
		or row.slack < other.slack
		or (row.slack == other.slack and row.bins.size() < other.bins.size())
	)


static func check_stock(stock: Array, requests: Array) -> Dictionary:
	var n := stock.size()
	if n < 1 or n > 12:
		return {"error": "Expected 1 to 12 stock bins"}
	var total := 0
	for amount in stock:
		if typeof(amount) != TYPE_INT or amount < 0 or amount > 9007199254740991 - total:
			return {"error": "Invalid stock or total"}
		total += amount

	var need := PackedInt64Array()
	need.resize(1 << n)
	for options in requests:
		if typeof(options) != TYPE_ARRAY or options.is_empty():
			return {"error": "Request needs at least one option"}
		var pattern := 0
		for bin in options:
			if typeof(bin) != TYPE_INT or bin < 0 or bin >= n or (pattern & (1 << bin)):
				return {"error": "Expected distinct valid bin indices"}
			pattern |= 1 << bin
		need[pattern] += 1

	# Count every ticket confined to a group, including its proper subsets.
	for i in range(n):
		var bit := 1 << i
		for mask in range(1, need.size()):
			if mask & bit:
				need[mask] += need[mask ^ bit]

	var limits: Array[Dictionary] = []
	for i in range(n):
		limits.append({})
	var shortage := {}
	for mask in range(1, need.size()):
		var bins: Array[int] = []
		var supply := 0
		for i in range(n):
			if mask & (1 << i):
				bins.append(i)
				supply += stock[i]
		var row := {
			"bins": bins, "supply": supply, "need": need[mask], "slack": supply - need[mask]
		}
		if row.slack < 0 and _tighter(row, shortage):
			shortage = row
		for i in bins:
			if _tighter(row, limits[i]):
				limits[i] = row

	var ok := shortage.is_empty()
	var spare: Array[int] = []
	if ok:
		for limit in limits:
			spare.append(limit.slack)
	return {
		"possible": ok,
		"short": null if ok else shortage,
		"limits": limits,
		"spare": spare if ok else null,
	}
