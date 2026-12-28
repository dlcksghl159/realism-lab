extends RefCounted
## Capsule pair reference for Godot 4.8. Positions are Vector3, time is phase.
## Call setup with blade ends relative to the pivot, target ends in world space.
## Reuse the object only after a query finishes. Keep coordinates near the origin.

var _base: Vector3
var _relative: Vector3
var _turn: float
var _axis: Vector3
var _a: Vector3
var _b: Vector3
var _edge: Vector3
var _radius: float
var _guard: float
var _accel: float
var _ready := false
var _samples: int
var _budget: int
var _tolerance: float
var _pending: float
var _limit: String


func setup(spec: Dictionary) -> bool:
	_ready = false
	var blade: Dictionary = spec.blade
	var target: Dictionary = spec.target
	var hub: Vector3 = spec.hub
	var move: Vector3 = spec.get("move", Vector3.ZERO)
	var travel: Vector3 = target.get("move", Vector3.ZERO)
	_turn = spec.turn
	_axis = spec.axis
	_a = blade.a
	_b = blade.b
	_edge = target.b - target.a
	_base = hub - target.a
	_relative = move - travel
	_radius = blade.radius + target.radius
	if not is_finite(_turn) or absf(_turn) > TAU:
		return false
	if not is_finite(_radius) or minf(blade.radius, target.radius) < 0:
		return false
	if not _axis.is_finite() or not is_finite(_axis.length_squared()) or _axis.length() < 1.0e-12:
		return false
	_axis = _axis.normalized()
	var scale := maxf(1.0, _radius)
	for v: Vector3 in [hub, move, travel, target.a, target.b, _a, _b, _relative, _base, _edge]:
		if not v.is_finite() or not is_finite(v.length()):
			return false
		scale = maxf(scale, v.length())
	# Local-coordinate allowance for a single-precision Vector3 build.
	_guard = scale * 0.000002
	_accel = maxf(_a.length(), _b.length()) * _turn * _turn
	_ready = true
	return true


func _at(t: float) -> Dictionary:
	_samples += 1
	var h := _base + _relative * t
	var a := h + _a.rotated(_axis, _turn * t)
	var b := h + _b.rotated(_axis, _turn * t)
	var pair := Geometry3D.get_closest_points_between_segments(a, b, Vector3.ZERO, _edge)
	var d := pair[0] - pair[1]
	return {"a": a, "b": b, "n": d.normalized(), "t": t, "gap": d.length() - _radius}


func _project(p: Dictionary, n: Vector3) -> float:
	return minf(n.dot(p.a), n.dot(p.b)) - maxf(0.0, n.dot(_edge))


func _excluded(l: Dictionary, r: Dictionary) -> bool:
	var w: float = r.t - l.t
	var threshold := _radius + _guard + _accel * w * w / 8.0
	var n: Vector3 = l.n
	var m: Vector3 = r.n
	if _project(l, n) > threshold and _project(r, n) > threshold:
		return true
	if _project(l, m) > threshold and _project(r, m) > threshold:
		return true
	if _project(l, n) <= threshold or _project(r, m) <= threshold:
		return false
	# Bound the quadratic in the interpolated direction.
	var mixed := minf(n.dot(r.a) + m.dot(l.a), n.dot(r.b) + m.dot(l.b))
	return mixed - maxf(0.0, n.dot(_edge) + m.dot(_edge)) > 2.0 * threshold


func _search(l: Dictionary, r: Dictionary) -> Array:
	if l.gap <= 0.0:
		return [l.t, l.t]
	if r.gap > 0.0 and _excluded(l, r):
		return []
	var width: float = r.t - l.t
	if r.gap <= 0.0 and width <= _tolerance:
		return [l.t, r.t]
	if _samples >= _budget or width <= maxf(_tolerance * 0.125, 1.0e-9):
		_pending = minf(_pending, l.t)
		if _limit == "":
			_limit = "budget" if _samples >= _budget else "precision"
		return [l.t, r.t] if r.gap <= 0.0 else []
	var mid := _at(l.t + width * 0.5)
	var early := _search(l, mid)
	return early if early.size() else _search(mid, r)


func trace(first := 0.0, last := 1.0, tolerance := 0.00001, budget := 96) -> Dictionary:
	if not _ready or not (0.0 <= first and first <= last and last <= 1.0):
		return {"state": "invalid"}
	if tolerance <= 0.0 or not is_finite(tolerance) or budget < 2:
		return {"state": "invalid"}
	_samples = 0
	_budget = budget
	_tolerance = tolerance
	_pending = INF
	_limit = ""
	var a := _at(first)
	var b := a if last == first else _at(last)
	var bracket := _search(a, b)
	var out := {"samples": _samples, "limit": _limit, "precise": false}
	if bracket.size():
		var lower := minf(_pending, bracket[0])
		out.state = "hit"
		out.window = [lower, bracket[1]]
		out.precise = bracket[1] - lower <= tolerance
	elif _pending < INF:
		out.state = "uncertain"
		out.window = [_pending, last]
	else:
		out.state = "clear"
		out.precise = true
		out.window = []
	return out
