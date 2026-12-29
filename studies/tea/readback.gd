# Run with --headless. Combine the imported buffers with Godot's sampled
# weights on the CPU. This checks the import without requiring a GPU.
extends SceneTree

func _initialize():
    var path = OS.get_cmdline_user_args()[0]
    var folder = path.get_base_dir().get_base_dir().path_join(".local/tea/play")
    DirAccess.make_dir_recursive_absolute(folder)
    var src = FileAccess.open(path, FileAccess.READ)
    src.seek(12)
    var n_bytes = src.get_32()
    src.seek(20)
    var meta = JSON.parse_string(src.get_buffer(n_bytes).get_string_from_utf8())
    var coordinates = meta.extras.lip
    var lip = Vector3(coordinates[0], coordinates[1], coordinates[2])
    src.close()
    var doc = GLTFDocument.new()
    var state = GLTFState.new()
    var err = doc.append_from_file(path, state)
    if err:
        quit(1)
        return
    var stage = doc.generate_scene(state, 60.0, false, false)
    get_root().add_child(stage)
    var jet = stage.find_child("Jet", true, false)
    var kettle = stage.find_child("Kettle", true, false)
    var slice = stage.find_child("Yuja slice", true, false)
    var player = stage.find_child("AnimationPlayer", true, false)
    var materials = ["Yuja slice", "Peel bubbles", "Chrysanthemum", "Peppermint"]
    var report = {"engine": Engine.get_version_info().string, "flags": [], "samples": []}
    for clip in ["Pour Bloom", "Pour Mint", "Pour Yuja"]:
        player.play(clip)
        player.seek(1.35, true)
        var record = [clip]
        for child_name in materials:
            record.append(stage.find_child(child_name, true, false).scale.x > .5)
        report.flags.append(record)
    var original
    var shapes = []
    var relative = false
    if Engine.get_version_info().hex < 0x040500:
        # The 4.4 dummy renderer can return an empty blend array. Read its
        # importer mesh before the dummy renderer, then sample the same player.
        for asset in state.get_meshes():
            var mesh = asset.mesh
            if mesh.get_blend_shape_count() != 8:
                continue
            original = mesh.get_surface_arrays(0)[Mesh.ARRAY_VERTEX]
            relative = mesh.get_blend_shape_mode() == Mesh.BLEND_SHAPE_MODE_RELATIVE
            for s in range(8):
                shapes.append(mesh.get_surface_blend_shape_arrays(0,s))
    else:
        original = jet.mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
        shapes = jet.mesh.surface_get_blend_shape_arrays(0)
        relative = jet.mesh.blend_shape_mode == Mesh.BLEND_SHAPE_MODE_RELATIVE
    if shapes.size() != 8 or original.size() != 612:
        push_error("Expected 8 targets and 612 stream vertices")
        quit(2)
        return
    print("Mesh ", original.size(), " vertices, ", shapes.size(), " targets, relative ", relative)
    var writer = FileAccess.open(folder.path_join("godot.bin"), FileAccess.WRITE)
    for i in range(181):
        player.seek(i / 60.0, true)
        var p = kettle.transform * lip
        var weights = []
        var vertices = original.duplicate()
        for j in range(shapes.size()):
            var w = jet.get_blend_shape_value(j)
            weights.append(w)
            var target = shapes[j][Mesh.ARRAY_VERTEX]
            for k in range(original.size()):
                var shift = target[k] if relative else target[k] - original[k]
                vertices[k] += w * shift
        report.samples.append({"lip": [p.x,p.y,p.z], "height": slice.position.y, "weights": weights})
        writer.store_buffer(vertices.to_byte_array())
    writer.close()
    writer = FileAccess.open(folder.path_join("godot.json"), FileAccess.WRITE)
    writer.store_string(JSON.stringify(report, "", true, true))
    writer.close()
    print("GODOT CHECK ",report.engine, " ", report.flags, " ",report.samples.size()," samples")
    stage.free()
    quit()
