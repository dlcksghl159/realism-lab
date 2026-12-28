extends RefCounted
## Cheap candidate filter for swing.gd with Vector3 fields, Godot 4.8.
## A positive result needs a narrow-phase query. Build once per active span.
## Use zero pieces for a reach bound, or 1 to 16 for shorter arc bounds.

var _boxes: Array[AABB] = []
var _inverse := 0.0


func setup(spec: Dictionary, pieces := 4) -> bool:
	_boxes.clear()
	if pieces < 0 or pieces > 16:
		return false
	var hub: Vector3 = spec.hub
	var move: Vector3 = spec.get("move", Vector3.ZERO)
	var axis: Vector3 = spec.axis
	var delta: float = spec.turn
	var blade: Dictionary = spec.blade
	var a: Vector3 = blade.a
	var b: Vector3 = blade.b
	var radius: float = blade.radius
	if not is_finite(delta) or absf(delta) > TAU or not is_finite(radius) or radius < 0.0:
		return false
	var scale := maxf(1.0, radius)
	for v: Vector3 in [a, b, hub, move, axis]:
		if not v.is_finite() or v.length() > 1.0e12:
			return false
		scale = maxf(scale, v.length())
	if axis.length() < 1.0e-12:
		return false
	axis = axis.normalized()
	var reach := maxf(a.length(), b.length())
	var pad := radius + scale * 1.0e-5
	_inverse = 1.0 / maxi(1, pieces)
	if pieces == 0:
		_boxes.append(AABB(hub, Vector3.ZERO).expand(hub + move).grow(reach + pad))
		return true
	# The maximum second derivative of either end, times interval^2 / 8.
	# The pivot translation is linear. Convexity fills in the interior.
	pad += reach * delta * delta * _inverse * _inverse / 8.0
	var first := hub + a
	var second := hub + b
	for i in pieces:
		var t := (i + 1) * _inverse
		var h := hub + move * t
		var p := h + a.rotated(axis, delta * t)
		var q := h + b.rotated(axis, delta * t)
		var box := AABB(first, Vector3.ZERO).expand(second).expand(p).expand(q)
		_boxes.append(box.grow(pad))
		first = p
		second = q
	return true


func candidate(target: Dictionary) -> bool:
	if _boxes.is_empty():
		return true
	var a: Vector3 = target.a
	var b: Vector3 = target.b
	var move: Vector3 = target.get("move", Vector3.ZERO)
	var radius: float = target.radius
	var extent := maxf(a.length(), maxf(b.length(), move.length()))
	if not a.is_finite() or not b.is_finite() or not move.is_finite():
		return true
	if not is_finite(radius) or radius < 0.0 or extent > 1.0e12:
		return true
	var step := move * _inverse
	var box := AABB(a, Vector3.ZERO).expand(b).expand(a + step).expand(b + step)
	box = box.grow(radius + maxf(1.0, extent) * 1.0e-5)
	for region in _boxes:
		if region.intersects(box):
			return true
		box.position += step
	return false
