extends RefCounted
## One local attack, exact integer times. All intervals are [start, end).
## Output Vector4i fields are (time, kind, actor, part).

enum Kind { WALL, PARRY, BODY }
const LIMIT := 2147483647


class Span:
	var kind: int
	var actor: int
	var part: int
	var enter: int
	var leave: int
	var eligible: int
	var until: int

	func _init(k: int, who: int, piece: int, a: int, b: int, on: int, off: int) -> void:
		kind = k
		actor = who
		part = piece
		enter = a
		leave = b
		eligible = on
		until = off


var stopped := false
var _next := 0
var _spent := {}
var _pending: Array[Vector4i] = []


## Clip the slice to active time and cancellation before calling. False leaves
## the clock and output unchanged. Supply occupied spans, not uncertainty.
func step(begin: int, end: int, spans: Array, events: Array) -> bool:
	if stopped or begin < _next or end < begin or end > LIMIT:
		return false
	if is_same(spans, events) or events.is_read_only():
		return false
	if events.is_typed() and events.get_typed_builtin() != TYPE_VECTOR4I:
		return false
	_pending.clear()
	for item in spans:
		if not item is Span:
			return false
		var s: Span = item
		if s.actor < 0 or s.actor > LIMIT or s.part < 0 or s.part > LIMIT:
			return false
		if s.enter < 0 or s.enter > s.leave or s.leave > LIMIT:
			return false
		if s.eligible < 0 or s.eligible > s.until or s.until > LIMIT:
			return false
		if s.kind < Kind.WALL or s.kind > Kind.BODY:
			return false
		var t := maxi(begin, maxi(s.enter, s.eligible))
		if t < mini(end, mini(s.leave, s.until)):
			_pending.append(Vector4i(t, s.kind, s.actor, s.part))
	_pending.sort()
	events.clear()
	for hit: Vector4i in _pending:
		if hit.y != Kind.WALL:
			if _spent.has(hit.z):
				continue
			_spent[hit.z] = true
		events.append(hit)
		if hit.y != Kind.BODY:
			stopped = true
			break
	_next = end
	return true
