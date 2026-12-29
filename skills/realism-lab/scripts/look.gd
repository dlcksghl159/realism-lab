extends RefCounted
## Monotonic milliseconds, degrees right and down. Read one unshaped axis pair.
## Rejected operations return false, a non-finite scalar or Vector2.INF.
## Keep the accumulator in 64-bit scalars even on a single-precision engine.

var _last := 0.0
var _yaw := 0.0
var _pitch := 0.0
var _lo := -89.0
var _hi := 89.0
var _vx := 0.0
var _vy := 0.0
var _kx := 1.0
var _ky := 1.0
var _paused := false


static func radial(x: float, y: float, inner: float, outer: float, exponent := 1.0) -> Vector2:
	if not (absf(x) <= 1.0 and absf(y) <= 1.0 and is_finite(exponent) and exponent > 0):
		return Vector2.INF
	if not (inner >= 0 and inner < outer and outer <= 1.0):
		return Vector2.INF
	var r := sqrt(x * x + y * y)
	if r <= inner:
		return Vector2.ZERO
	var m := pow(minf(1.0, (r - inner) / (outer - inner)), exponent)
	return Vector2((x / r) * m, (y / r) * m)


static func _slope(fov: float) -> float:
	return tan(deg_to_rad(fov) / 2.0) if fov > 0 and fov < 180 else NAN


static func span(fov: float, ratio: float) -> float:
	if not (is_finite(ratio) and ratio > 0):
		return NAN
	var angle := 2.0 * rad_to_deg(atan(_slope(fov) * ratio))
	return angle if angle > 0 and angle < 180 else NAN


## Use a gain of 1.0 for fixed degrees. Match at 0 for the center and 1 for the edge.
static func gain(base_fov: float, active_fov: float, at_fraction: float) -> float:
	var a := _slope(base_fov)
	var b := _slope(active_fov)
	if not (at_fraction >= 0 and at_fraction <= 1 and a > 0 and b > 0):
		return NAN
	var k := b / a if at_fraction == 0 else atan(at_fraction * b) / atan(at_fraction * a)
	return k if is_finite(k) and k > 0 else NAN


func reset(t: float, yaw := 0.0, pitch := 0.0, low := -89.0, high := 89.0) -> bool:
	if not (is_finite(t) and t >= 0 and is_finite(yaw) and Vector2(yaw, pitch).is_finite()):
		return false
	if not (-90.0 <= low and low <= pitch and pitch <= high and high <= 90.0):
		return false
	_last = t
	_yaw = yaw
	_pitch = pitch
	_lo = low
	_hi = high
	_vx = 0.0
	_vy = 0.0
	_kx = 1.0
	_ky = 1.0
	_paused = false
	return true


func _read(t: float, dx: float, dy: float, commit: bool) -> Vector2:
	if not (is_finite(t) and t >= _last):
		return Vector2.INF
	var dt := (t - _last) / 1000.0
	var x := _yaw + _vx * dt * _kx + dx * _kx
	var y := _pitch + _vy * dt * _ky
	if not is_finite(y):
		return Vector2.INF
	y = clampf(y, _lo, _hi) + dy * _ky
	if not (is_finite(y) and Vector2(x, y).is_finite()):
		return Vector2.INF
	y = clampf(y, _lo, _hi)
	if commit:
		_yaw = x
		_pitch = y
		_last = t
	return Vector2(x, y)


## Read without advancing the input clock.
func at(t: float) -> Vector2:
	return _read(t, 0.0, 0.0, false)


## Replace the sum of held inputs in base degrees per second.
func rate(t: float, x: float, y: float) -> bool:
	if not (is_finite(x) and is_finite(y) and _read(t, 0.0, 0.0, true).is_finite()):
		return false
	if not _paused:
		_vx = x
		_vy = y
	return true


## Consume one gesture increment in base degrees.
func drag(t: float, x: float, y: float) -> bool:
	if not (is_finite(x) and is_finite(y)):
		return false
	return _read(t, 0.0 if _paused else x, 0.0 if _paused else y, true).is_finite()


func scale(t: float, x: float, y: float) -> bool:
	if not (x > 0 and y > 0 and is_finite(x) and is_finite(y)):
		return false
	if not _read(t, 0.0, 0.0, true).is_finite():
		return false
	_kx = x
	_ky = y
	return true


func pause(t: float, on := true) -> bool:
	if not _read(t, 0.0, 0.0, true).is_finite():
		return false
	_paused = on
	if on:
		_vx = 0.0
		_vy = 0.0
	return true
