# Export local markers in metres. All three takes share one frame and one time grid.
extends SceneTree

const Assembly = preload("res://assembly.gd")
const POINTS = {
	"Slide": ["slidef", -.00096],
	"Shaft": ["shaftf", .001],
	"Main": ["mainf", .02425],
	"Pin": ["tyref1", .00415],
	"Rim": ["tyref1", .0105]
}


func _initialize() -> void:
	call_deferred("capture")


func capture() -> void:
	var train := Assembly.new()
	root.add_child(train)
	train.setup()
	var folder := "res://captures"
	var suffix := 1
	while DirAccess.dir_exists_absolute(folder) or FileAccess.file_exists(folder):
		suffix += 1
		folder = "res://captures-" + str(suffix)
	if DirAccess.make_dir_absolute(folder) != OK:
		push_error("Extract the kit into a writable directory first.")
		quit(2)
		return
	for take in ["all", "optimized", "pinned"]:
		train.select_clip(take == "optimized", take == "pinned")
		var file := FileAccess.open(folder + "/" + take + ".csv", FileAccess.WRITE)
		file.store_line("sample,time_s,marker,x_m,y_m,z_m")
		var visits := range(721)
		visits.append_array([540, 0, 180, 360, 720])
		for i in visits.size():
			var t: float = visits[i] / 720.0
			train.pose(TAU * train.ENGINE_RADIUS * t)
			for key in POINTS:
				var item: Array = POINTS[key]
				var part: Node3D = train.joints[item[0]]
				var p := part.transform * Vector3(item[1], 0, 0)
				file.store_line("%d,%.12f,%s,%.12f,%.12f,%.12f" % [i, t, key, p.x, p.y, p.z])
		file.close()
	print("Marker traces written to ", ProjectSettings.globalize_path(folder))
	quit()
