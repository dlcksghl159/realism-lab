extends RefCounted
## Reference for rotating capsule checks, Godot 4.8. Use on short candidate lists.
## All vector fields accept a Vector3 or three scalar coordinates. The inner
## calculation uses 64-bit scalars. Reuse only after the previous call returns.
## A and B are blade offsets from the pivot. The target may only translate.

var _base: PackedFloat64Array
var _velocity: PackedFloat64Array
var _turn: float
var _axis: PackedFloat64Array
var _a: PackedFloat64Array
var _b: PackedFloat64Array
var _e: PackedFloat64Array
var _zero := PackedFloat64Array([0.0, 0.0, 0.0])
var _radius: float
var _guard: float
var _accel: float
var _ready := false
var _samples: int
var _budget: int
var _tolerance: float
var _pending: float
var _limit: String


static func _dot(a: PackedFloat64Array, b: PackedFloat64Array) -> float:
	return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


static func _cross(a: PackedFloat64Array, b: PackedFloat64Array) -> PackedFloat64Array:
	return PackedFloat64Array(
		[a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
	)


static func _add(a: PackedFloat64Array, b: PackedFloat64Array, t := 1.0) -> PackedFloat64Array:
	return PackedFloat64Array([a[0] + t * b[0], a[1] + t * b[1], a[2] + t * b[2]])


static func _read(v: Variant) -> PackedFloat64Array:
	if typeof(v) != TYPE_VECTOR3:
		if (
			typeof(v) not in [TYPE_ARRAY, TYPE_PACKED_FLOAT32_ARRAY, TYPE_PACKED_FLOAT64_ARRAY]
			or v.size() != 3
		):
			return PackedFloat64Array()
	for i in 3:
		if typeof(v[i]) not in [TYPE_FLOAT, TYPE_INT] or not is_finite(v[i]):
			return PackedFloat64Array()
	return PackedFloat64Array([v[0], v[1], v[2]])


func setup(spec: Dictionary) -> bool:
	_ready = false
	var blade: Dictionary = spec.get("blade", {})
	var target: Dictionary = spec.get("target", {})
	var hub := _read(spec.get("hub"))
	var move := _read(spec.get("move", _zero))
	var travel := _read(target.get("move", _zero))
	_turn = spec.get("turn", INF)
	_axis = _read(spec.get("axis"))
	_a = _read(blade.get("a"))
	_b = _read(blade.get("b"))
	var p := _read(target.get("a"))
	var q := _read(target.get("b"))
	var br: float = blade.get("radius", -1.0)
	var tr: float = target.get("radius", -1.0)
	_radius = br + tr
	if not is_finite(_turn) or absf(_turn) > TAU or not is_finite(_radius) or minf(br, tr) < 0.0:
		return false
	var scale := maxf(1.0, _radius)
	for v: PackedFloat64Array in [hub, move, travel, p, q, _a, _b, _axis]:
		if v.size() != 3 or _dot(v, v) > 1.0e24:
			return false
		scale = maxf(scale, sqrt(_dot(v, v)))
	var size := sqrt(_dot(_axis, _axis))
	if size < 1.0e-12 or scale > 1.0e12:
		return false
	_axis = _add(_zero, _axis, 1.0 / size)
	_base = _add(hub, p, -1.0)
	_e = _add(q, p, -1.0)
	_velocity = _add(move, travel, -1.0)
	_guard = scale * 3.0e-14 * (1.0 + absf(_turn))
	_accel = sqrt(maxf(_dot(_a, _a), _dot(_b, _b))) * _turn * _turn
	_ready = true
	return true


func _rotate(p: PackedFloat64Array, c: float, s: float) -> PackedFloat64Array:
	var x := _add(_zero, p, c)
	x = _add(x, _cross(_axis, p), s)
	return _add(x, _axis, _dot(_axis, p) * (1.0 - c))


func _pair(a: PackedFloat64Array, b: PackedFloat64Array) -> PackedFloat64Array:
	var d := _add(b, a, -1.0)
	var dd := _dot(d, d)
	var ee := _dot(_e, _e)
	var de := _dot(d, _e)
	var da := _dot(d, a)
	var ea := _dot(_e, a)
	var u := 0.0
	# First minimize with respect to both lines. If the optimum lands past
	# either end of the target, solve against that end on its own.
	if dd > 0.0:
		if ee == 0.0:
			u = clampf(-da / dd, 0.0, 1.0)
		else:
			var n := _cross(d, _e)
			var k := _dot(n, n)
			if k > 0.0:
				u = clampf(_dot(_cross(_e, a), n) / k, 0.0, 1.0)
			var v := (de * u + ea) / ee
			if v < 0.0:
				u = clampf(-da / dd, 0.0, 1.0)
			elif v > 1.0:
				u = clampf((de - da) / dd, 0.0, 1.0)
	var t := clampf((de * u + ea) / ee, 0.0, 1.0) if ee > 0.0 else 0.0
	return _add(_add(a, d, u), _e, -t)


func _at(t: float) -> Dictionary:
	_samples += 1
	var h := _add(_base, _velocity, t)
	var c := cos(_turn * t)
	var s := sin(_turn * t)
	var a := _add(h, _rotate(_a, c, s))
	var b := _add(h, _rotate(_b, c, s))
	var delta := _pair(a, b)
	var gap := sqrt(_dot(delta, delta))
	var n := _add(_zero, delta, 1.0 / gap) if gap > _guard else _zero
	return {"a": a, "b": b, "n": n, "t": t, "gap": gap - _radius}


func _project(p: Dictionary, n: PackedFloat64Array) -> float:
	return minf(_dot(n, p.a), _dot(n, p.b)) - maxf(0.0, _dot(n, _e))


func _excluded(l: Dictionary, r: Dictionary) -> bool:
	var w: float = r.t - l.t
	var limit := _radius + _guard + _accel * w * w / 8.0
	var n: PackedFloat64Array = l.n
	var m: PackedFloat64Array = r.n
	if _project(l, n) > limit and _project(r, n) > limit:
		return true
	if _project(l, m) > limit and _project(r, m) > limit:
		return true
	if _project(l, n) <= limit or _project(r, m) <= limit:
		return false
	var mixed := minf(_dot(n, r.a) + _dot(m, l.a), _dot(n, r.b) + _dot(m, l.b))
	return mixed - maxf(0.0, _dot(n, _e) + _dot(m, _e)) > 2.0 * limit


func _search(l: Dictionary, r: Dictionary) -> Array:
	if l.gap <= 0.0:
		return [l.t, l.t]
	if r.gap > 0.0 and _excluded(l, r):
		return []
	var width: float = r.t - l.t
	if r.gap <= 0.0 and width <= _tolerance:
		return [l.t, r.t]
	if _samples >= _budget or width <= 1.0e-13:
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
