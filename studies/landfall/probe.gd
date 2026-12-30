# Godot 4 headless. No imports, images, sounds or animation assets.
extends SceneTree

const START := Vector3(-2.4, 0, -0.8)
const FINISH := Vector3(0.2, 0, 0.5)
var movers: Array[Node3D]
var tick := -5

func warm() -> void:
    physics_interpolation = true
    for label in ["keep", "before", "after"]:
        var actor := rig(label)
        movers.append(actor)
        # Establish both interpolation pumps before asking for a reset.
        actor.get_global_transform_interpolated()
        var breast: Node3D = actor.get_node("Mount/Breast")
        breast.get_global_transform_interpolated()
        actor.reset_physics_interpolation()

func rig(label: String) -> Node3D:
    var actor := Node3D.new()
    actor.name = label
    actor.position = START
    actor.rotation.y = deg_to_rad(-60.0)
    root.add_child(actor)
    var mount := Node3D.new()
    mount.name = "Mount"
    actor.add_child(mount)
    var breast := Node3D.new()
    breast.name = "Breast"
    breast.position = Vector3(0.0, 0.72, 0.36)
    mount.add_child(breast)
    return actor

func clip(arc: bool) -> Animation:
    var anim := Animation.new()
    anim.length = 0.4
    var index := anim.add_track(Animation.TYPE_ROTATION_3D)
    anim.track_set_path(index, NodePath("Mount/Breast"))
    for i in range(25):
        var u := float(i) / 24.0
        var angle := 256.0 * u * u * (1.0-u) * (1.0-u) if arc else 0.0
        anim.rotation_track_insert_key(index, float(i)/60.0, Quaternion(Vector3.UP, deg_to_rad(angle)))
    return anim

func heading(pose: Transform3D) -> float:
    return rad_to_deg(atan2(pose.basis.z.x, pose.basis.z.z))

func observe(actor: Node3D, stage: String, interp: bool) -> void:
    var mount: Node3D = actor.get_node("Mount")
    var breast: Node3D = mount.get_node("Breast")
    var a := actor.get_global_transform_interpolated() if interp else actor.global_transform
    var b := breast.get_global_transform_interpolated() if interp else breast.global_transform
    var fraction := Engine.get_physics_interpolation_fraction() if interp else -1.0
    var row := [actor.name, stage, tick, fraction,
        heading(actor.global_transform), heading(mount.global_transform), heading(breast.global_transform),
        a.origin.x, a.origin.z, heading(a), b.origin.x, b.origin.z, heading(b)]
    print("LAND ", JSON.stringify(row))

func mid_turn(actor: Node3D) -> AnimationPlayer:
    var player := AnimationPlayer.new()
    actor.add_child(player)
    player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
    var clips := AnimationLibrary.new()
    clips.add_animation("turn", clip(true))
    clips.add_animation("perch", clip(false))
    player.add_animation_library("", clips)
    player.play("turn")
    player.advance(0.2)
    return player

func playback(offset: bool) -> void:
    var actor := rig("held" if offset else "free")
    var mount: Node3D = actor.get_node("Mount")
    var player := mid_turn(actor)
    observe(actor, "mid", false)
    actor.position = FINISH
    actor.rotation.y = deg_to_rad(60.0)
    if offset:
        mount.rotation.y = deg_to_rad(-120.0)
    player.play("perch")
    observe(actor, "requested", false)
    actor.reset_physics_interpolation()
    observe(actor, "reset", false)
    player.advance(0.0)
    observe(actor, "evaluated", false)
    mount.rotation.y = 0.0
    observe(actor, "placed", false)

func _physics_process(_delta: float) -> bool:
    tick += 1
    if tick == -4:
        warm()
    if tick == 0:
        for actor in movers:
            if actor.name == "before":
                actor.reset_physics_interpolation()
            actor.position = FINISH
            actor.rotation.y = deg_to_rad(60.0)
            if actor.name == "after":
                actor.reset_physics_interpolation()
        playback(false)
        playback(true)
    return tick >= 3

func _process(_delta: float) -> bool:
    for actor in movers:
        if tick >= -1 and tick <= 1:
            observe(actor, "sample", true)
        else:
            actor.get_global_transform_interpolated()
            var breast: Node3D = actor.get_node("Mount/Breast")
            breast.get_global_transform_interpolated()
    return false
