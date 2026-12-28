extends Node3D
## The rules for one crossing. No input devices or UI in this scene.
## Stage is the count of completed jobs. Recoveries keep completed jobs.

const Runner = preload("res://src/runner.gd")
const Course = preload("res://src/course.gd")
const RANGE := 1.59
const FALL_LIMIT := -.93

signal cue(kind: String)

var actor: Runner
var port: Course
var stage := 0
var clock := 0.0
var wet := 0.0
var cooldown := 0.0
var pending := 0.0
var assisted := false
var automatic := false
var active := false
var falls := 0
var recalls := 0
var jumps := 0
var last_time := 0.0
var splits := []
var floor_id := -1
var here := false
var ready_to_work := false


func _ready() -> void:
	port = Course.new()
	add_child(port)
	actor = Runner.new()
	add_child(actor)
	recover()


func restart() -> void:
	stage = 0
	assisted = false
	clock = 0.
	falls = 0
	recalls = 0
	jumps = 0
	active = false
	last_time = 0.
	splits.clear()
	port.rewind()
	recover()


func recover() -> void:
	wet = 0.
	cooldown = 0.
	pending = 0.
	automatic = false
	floor_id = -1
	here = false
	ready_to_work = false
	port.place(actor,stage)
	actor.warp(0.0)
	port.carry_cell(actor.pack,stage)
	actor.contact(port.wharf)
	cue.emit("return")


func update_range() -> void:
	floor_id = port.surfaces.find(actor.motor.support)
	here = stage < 3 and floor_id == stage+1
	var line := port.port(stage)-actor.global_position
	ready_to_work = here and Runner.horizontal(line).length() <= RANGE and absf(line.y)<1.13


func advance(dt: float, direction: Vector3, walk: bool, jump: bool, use: bool, recall := false, auto_use := false) -> void:
	port.advance(dt if active or direction.length_squared() > .001 or jump else 0.)
	if stage >= 3:
		actor.step(dt,Vector3.ZERO,false,false)
		actor.contact(port.wharf)
		return
	if active or direction.length_squared() > .001 or jump:
		active = true
		clock += dt
	if wet > 0.:
		wet -= dt
		if wet <= 0.:
			recover()
		return
	if recall:
		recalls += 1
		recover()
		return
	cooldown = maxf(0.,cooldown-dt)
	# A waiting press can still succeed. Reject it only once it expires.
	var expiring := pending>0. and pending<=dt
	pending = maxf(0.,pending-dt)
	if use and cooldown == 0.:
		pending = .19
		automatic = false
	elif auto_use and ready_to_work and pending<=0. and cooldown==0.:
		pending = dt
		automatic = true
	actor.step(dt,direction,walk,jump)
	if actor.lifted:
		jumps += 1
		cue.emit("jump")
	elif actor.motor.landed and active:
		cue.emit("land")
	elif actor.footfall:
		cue.emit("step")
	if actor.global_position.y < FALL_LIMIT:
		falls += 1
		wet = .43
		ready_to_work = false
		here = false
		cue.emit("splash")
		return
	actor.contact(port.wharf)
	update_range()
	if pending > 0. and ready_to_work:
		assisted = assisted or automatic
		actor.interact(port.port(stage))
		stage += 1
		port.carry_cell(actor.pack,stage)
		pending = 0.
		cooldown = .35
		splits.append(clock-last_time)
		last_time = clock
		cue.emit(["","take","charge","light"][stage])
		update_range()
	elif expiring and pending<=0.:
		cue.emit("far")
