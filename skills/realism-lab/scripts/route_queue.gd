extends RefCounted
## One active corridor and at most one outstanding request per engagement.
## Call begin_context on target loss, encounter change, warp or a nav revision.
## On a single simulation thread, cancel the context, receive replies, then offer
## the latest observed point. The caller owns navigation queries and locomotion.
## Use metres, monotone integer steps, and a fresh instance for each moving actor.

var _next_id := 0
var _waiting := 0
var _deadline := 0
var _submitted: Variant = null
var _points := PackedVector3Array()
var _index := 0


func begin_context() -> void:
	_waiting = 0
	_submitted = null
	_points.clear()
	_index = 0


func advance(position: Vector3, radius: float) -> Variant:
	if not position.is_finite() or not is_finite(radius) or radius < 0:
		return null
	while _index < _points.size() and position.distance_to(_points[_index]) <= radius:
		_index += 1
	return null if _index >= _points.size() else _points[_index]


## Returns zero if a request would be redundant. A positive id must travel
## with the navigation result. Configure a finite timeout for lost callbacks.
func offer(goal: Vector3, tick: int, timeout_steps: int, change_m: float) -> int:
	if tick < 0 or timeout_steps < 1 or not goal.is_finite():
		return 0
	if not is_finite(change_m) or change_m < 0:
		return 0
	if _waiting:
		if tick < _deadline:
			return 0
		begin_context()
	if _submitted != null:
		var distance := goal.distance_to(_submitted)
		if distance == 0 or (_index < _points.size() and distance < change_m):
			return 0
	_submitted = goal
	_next_id += 1
	_waiting = _next_id
	_deadline = tick + timeout_steps
	return _waiting


## Supply a test for a walkable segment including actor clearance, terrain,
## allowed areas and link rules. With no test, follow the entire path in order.
## Limit queries outside this helper. A disconnected goal needs a fallback.
func receive(id: int, route: PackedVector3Array, position: Vector3, can_walk := Callable(),
		end_tolerance_m := 0.001) -> String:
	if id <= 0 or id != _waiting:
		return "stale"
	_waiting = 0
	if route.is_empty() or not position.is_finite() or end_tolerance_m < 0 or not is_finite(end_tolerance_m):
		begin_context()
		return "invalid"
	for point in route:
		if not point.is_finite():
			begin_context()
			return "invalid"
	if route[-1].distance_to(_submitted) > end_tolerance_m:
		begin_context()
		return "partial"
	var first := 0
	if not can_walk.is_null():
		if not can_walk.is_valid():
			begin_context()
			return "invalid"
		first = route.size() - 1
		while first >= 0 and not can_walk.call(position, route[first]):
			first -= 1
		if first < 0:
			begin_context()
			return "blocked"
	_points = route.duplicate()
	_index = first
	return "accepted"
