extends RefCounted
## One planned input stream. Do not edit transforms, velocity or mission flags.
const MOVES := {
	1:[KEY_W], 51:[KEY_SPACE], 52:[-KEY_SPACE], 110:[-KEY_W],
	122:[KEY_E], 123:[-KEY_E], 143:[KEY_W], 166:[KEY_SPACE], 167:[-KEY_SPACE],
	181:[KEY_A], 206:[-KEY_A], 221:[-KEY_W], 235:[KEY_E], 236:[-KEY_E],
	261:[KEY_W], 296:[KEY_SPACE], 297:[-KEY_SPACE], 319:[KEY_A], 333:[-KEY_A],
	353:[-KEY_W], 368:[KEY_E], 369:[-KEY_E]
}

static func send(target: Callable, code: int) -> void:
	var key := InputEventKey.new()
	key.physical_keycode = absi(code)
	key.keycode = absi(code)
	key.pressed = code > 0
	target.call(key)


static func tick(t: int, target: Callable) -> void:
	for code in MOVES.get(t,[]):
		send(target,code)
