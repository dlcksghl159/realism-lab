# Additional measurement after the separate pose and motion probes.
extends "res://probe.gd"

var players: Array[AnimationPlayer]

func _physics_process(_delta: float) -> bool:
    tick += 1
    if tick == -4:
        physics_interpolation = true
        for label in ["none", "early", "late", "twice", "delayed"]:
            var actor := rig(label)
            movers.append(actor)
            players.append(mid_turn(actor))
            actor.get_global_transform_interpolated()
            var breast: Node3D = actor.get_node("Mount/Breast")
            breast.get_global_transform_interpolated()
            actor.reset_physics_interpolation()
    if tick == 0:
        for i in range(movers.size()):
            var actor := movers[i]
            var player := players[i]
            actor.position = FINISH
            actor.rotation.y = deg_to_rad(60.0)
            player.play("perch")
            if actor.name in ["early", "twice", "delayed"]:
                actor.reset_physics_interpolation()
            if actor.name != "delayed":
                player.advance(0.0)
            if actor.name in ["late", "twice"]:
                actor.reset_physics_interpolation()
    if tick == 1:
        for i in range(movers.size()):
            if movers[i].name == "delayed":
                players[i].advance(0.0)
    return tick >= 3

func _process(_delta: float) -> bool:
    for actor in movers:
        if tick >= -1 and tick <= 2:
            observe(actor, "sample", true)
        else:
            actor.get_global_transform_interpolated()
            var breast: Node3D = actor.get_node("Mount/Breast")
            breast.get_global_transform_interpolated()
    return false
