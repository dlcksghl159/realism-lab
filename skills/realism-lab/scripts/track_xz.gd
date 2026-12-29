extends RefCounted
## One suspected target. Time is measured in simulation ticks.
## Reports use {round, at, id, kind, point}. Supply "sight" or "noise" and
## Vector2i(x, z) in one unit such as millimetres. Empty result means bad input.

var _sight: int
var _noise: int
var _round := -1
var _tick := -1
var _stamp: Dictionary = {}
var _goal: Variant = null


func _init(sight_ticks: int, noise_ticks: int) -> void:
	_sight = sight_ticks
	_noise = noise_ticks


func _fresh(cue: Dictionary, now: int) -> bool:
	var lifetime := _sight if cue.kind == "sight" else _noise
	return now - cue.at < lifetime


func _wins(cue: Dictionary, old: Dictionary) -> bool:
	if old.is_empty() or old.at != cue.at:
		return old.is_empty() or cue.at > old.at
	if old.kind != cue.kind:
		return cue.kind == "sight"
	return cue.id > old.id


func step(now: int, encounter: int, cues: Array = []) -> Dictionary:
	if now < 0 or now <= _tick or encounter < 0 or encounter < _round:
		return {}
	if _sight < 1 or _noise < 1:
		return {}
	var best: Dictionary = _stamp if encounter == _round else {}
	var point: Variant = _goal if encounter == _round else null
	for cue in cues:
		if not (cue is Dictionary) or not (cue.get("point") is Vector2i):
			return {}
		for key in ["at", "round", "id"]:
			if not (cue.get(key) is int) or cue[key] < 0:
				return {}
		if cue.at > now or cue.get("kind") not in ["sight", "noise"]:
			return {}
		if cue.round != encounter or not _fresh(cue, now) or not _wins(cue, best):
			continue
		best = {"kind": cue.kind, "round": encounter, "at": cue.at, "id": cue.id}
		point = cue.point
	if not best.is_empty() and not _fresh(best, now):
		point = null
	_tick = now
	_round = encounter
	_stamp = best
	_goal = point
	if point == null:
		return {"mode": "idle", "goal": null, "source": null}
	var mode := "track" if best.at == now else "search"
	if best.kind == "noise":
		mode = "investigate"
	return {"mode": mode, "goal": point, "source": best.duplicate()}
