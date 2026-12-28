extends RefCounted
## Generate an ankle target in character space. Lock the sole only during
## stance. The parent rig still solves reach and drives the actual skeleton.

enum Mode { FIXED, STRIDE, WORLD, DECK }

const SOLE := 0.112

var side: float
var anchored := false
var planted := false
var contact := false
var limited := false
var anchor := Transform3D.IDENTITY
var ankle := Vector3.ZERO
var basis := Basis.IDENTITY
var toe := 0.0
var swing := 0.0
var phase := 0.0
var weight := 0.0


func _init(direction: float) -> void:
	side = direction


func target(
	mode: int, clock: float, speed: float, cadence: float, stance: float,
	moving: float, airborne: float, vertical: float, allow: bool, frame: Transform3D
) -> void:
	phase = fposmod(clock + (0.5 if side > 0.0 else 0.0), 1.0)
	var fraction := phase / stance
	var u := clampf((phase - stance) / (1.0 - stance), 0.0, 1.0)
	var stride := 0.65 if mode == Mode.FIXED else speed * stance / cadence
	stride = minf(stride, 0.86)
	var travel := stride * (minf(fraction, 1.0) - 0.5 - smoothstep(0.0, 1.0, u))
	var lift := sin(u * PI)
	var run := smoothstep(1.1, 3.9, speed)
	swing = sin(TAU * (phase - 0.5 * stance)) * moving
	# The toe rolls off late. At the end of swing, present the heel again.
	var heel := 0.17 * (1.0 - smoothstep(0.0, 0.16, fraction))
	var roll := (0.42 + 0.29 * run) * smoothstep(0.68, 1.0, fraction)
	var pitch := lerpf(heel - roll, 0.17, smoothstep(0.13, 0.92, u)) * moving
	var roll_pivot := 0.070 if pitch >= 0.0 else -0.124
	var lateral := side * lerpf(0.134, 0.104 + 0.035 * lift, moving)
	var sole := Vector3(lateral, 0.0, lerpf(side * 0.032, travel, moving))
	contact = phase < stance
	var flat := fraction >= 0.16 and fraction <= 0.68
	var idle := moving < 0.04
	planted = allow and (idle or (flat and moving > 0.93))
	weight = 0.0
	var heading := Basis(Vector3.UP, -side * (0.06 + 0.08 * (1.0 - moving)))
	var point := Transform3D(heading, sole)
	# In WORLD mode the identity frame is deliberate. It is a counterexample
	# for the study and never the default on a moving platform.
	if mode >= Mode.WORLD and allow:
		if (contact or idle) and not anchored:
			anchor = frame * point
			anchored = true
		if anchored:
			weight = 1.0 if idle else (1.0 - smoothstep(0.68 * stance, stance + (1.0 - stance) * 0.32, phase))
			var held := frame.affine_inverse() * anchor
			point = point.interpolate_with(held, weight)
			if weight <= 0.0:
				anchored = false
	else:
		anchored = false
	var swing_height := lift * (0.103 + run * 0.163) * (1.13 - 0.76 * u)
	point.origin.y += moving * swing_height
	var pivot := Vector3(0, 0, roll_pivot)
	basis = point.basis * Basis(Vector3.RIGHT, pitch)
	ankle = point * pivot - basis * (pivot - Vector3.UP * SOLE)
	toe = -minf(0.0, pitch) * (1.0 - smoothstep(0.0, 0.28, u))
	if airborne > 0.0:
		var tuck := smoothstep(-4.0, 1.8, vertical)
		var high := 0.14 + 0.16 * tuck if side < 0.0 else 0.145 + 0.036 * tuck
		ankle = ankle.lerp(Vector3(side * 0.129, high, side * (0.113 + tuck * 0.137)), airborne)
		basis = basis.slerp(Basis(Vector3.RIGHT, -0.32 - side * 0.245), airborne)
		toe *= 1.0 - airborne
