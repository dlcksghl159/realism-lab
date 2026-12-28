extends SceneTree
## Pose probes from GLTFDocument's imported mesh, skin and Skeleton3D.
var home: String
var fixture: Dictionary
var report := []
var worst_rest := 0.0
var worst_weight := 0.0

func _initialize() -> void:
	call_deferred("run")

func probe(mesh: MeshInstance3D, mark: Dictionary) -> Array:
	var skeleton := mesh.get_node(mesh.skeleton) as Skeleton3D
	var skin := mesh.skin
	var arrays := mesh.mesh.surface_get_arrays(int(mark.piece))
	var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var indices: PackedInt32Array = arrays[Mesh.ARRAY_BONES]
	var weights: PackedFloat32Array = arrays[Mesh.ARRAY_WEIGHTS]
	var position := Vector3(mark.position[0],mark.position[1],mark.position[2])
	var i := int(mark.vertex)
	if i >= vertices.size() or not vertices[i].is_equal_approx(position):
		i = -1
		for k in vertices.size():
			if vertices[k].is_equal_approx(position):
				i = k
				break
	if i < 0:
		push_error("Missing vertex " + mark.name)
		return []
	worst_rest = maxf(worst_rest,vertices[i].distance_to(position))
	var refs := []
	for k in 4:
		var index := indices[4*i+k]
		var w := weights[4*i+k]
		if w == 0.0:
			continue
		var bone := skin.get_bind_bone(index)
		if bone < 0:
			bone = skeleton.find_bone(skin.get_bind_name(index))
		var name := String(skeleton.get_bone_name(bone))
		if name not in mark.joints:
			push_error("Missing joint " + name + " for " + mark.name)
			return []
		var j: int = mark.joints.find(name)
		worst_weight = maxf(worst_weight,absf(w - float(mark.weights[j])))
		var local := skin.get_bind_pose(index) * vertices[i]
		refs.append([skeleton,bone,local,w])
	return refs

func read(key: String, rate: int) -> bool:
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	var err := doc.append_from_file(home.path_join(key+".glb"),state)
	if err != OK:
		return false
	var model := doc.generate_scene(state,float(maxi(30,rate)),false,true)
	if not model:
		return false
	root.add_child(model)
	var players := model.find_children("*","AnimationPlayer",true,false)
	if players.size()!=1:
		return false
	var player := players[0] as AnimationPlayer
	var clip := player.get_animation("Duel")
	var name := "Duel"
	if rate < 1:
		var helper: GDScript = load(OS.get_cmdline_user_args()[1])
		var original: Animation = helper.restore(state,clip)
		if not original:
			push_error("Failed to transfer tracks")
			return false
		var path := home.path_join("motion.res")
		if ResourceSaver.save(original,path,ResourceSaver.FLAG_COMPRESS) != OK:
			return false
		clip = ResourceLoader.load(path,"Animation",ResourceLoader.CACHE_MODE_IGNORE)
		name = "Restored"
		if player.get_animation_library("").add_animation(name,clip) != OK:
			return false
	var tracks := 0
	for j in clip.get_track_count():
		tracks += clip.track_get_key_count(j)
	var probes := []
	for actor in fixture.actors:
		var mesh := model.find_child(actor.name+"_coat",true,false) as MeshInstance3D
		if not mesh:
			return false
		for m in actor.probes:
			var part := probe(mesh,m)
			if part.is_empty():
				return false
			probes.append(part)
	var result := PackedFloat32Array()
	result.resize(3*probes.size()*fixture.times.size())
	player.play(name,0.0)
	var offset := 0
	for t in fixture.times:
		player.seek(float(t)/float(fixture.rate),true,true)
		for refs in probes:
			var pos := Vector3.ZERO
			for ref in refs:
				var skel: Skeleton3D = ref[0]
				pos += (skel.global_transform * skel.get_bone_global_pose(ref[1]) * ref[2])*ref[3]
			result[offset] = pos.x
			result[offset+1] = pos.y
			result[offset+2] = pos.z
			offset+=3
	var out := FileAccess.open(home.path_join(key+"-godot-"+str(rate)+".bin"),FileAccess.WRITE)
	out.store_buffer(result.to_byte_array())
	out.close()
	report.append([key,rate,clip.length,clip.get_track_count(),tracks,worst_rest,worst_weight])
	print(report.back())
	model.free()
	return true

func run() -> void:
	var args := OS.get_cmdline_user_args()
	home=args[0]
	fixture=JSON.parse_string(FileAccess.get_file_as_string(home.path_join("playback.json")))
	var samples := [30,60,120,240,480,960,1920,0]
	if "--quick" in args:
		samples=[30,120,0]
	if "--native-only" in args:
		samples=[0]
	for rate in samples:
		if not read("exchange",rate):
			push_error("Could not sample animation")
			quit(1)
			return
	var file := "imports.json" if samples.size()==8 else "imports-test.json"
	var log_file:=FileAccess.open(home.path_join(file),FileAccess.WRITE)
	log_file.store_string(JSON.stringify({"version":Engine.get_version_info()["string"],"runs":report},"",true,true))
	log_file.close()
	quit(0)
