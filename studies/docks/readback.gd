extends SceneTree
## Run inside a temporary project with the game's importer settings.
const BOWL := preload("res://art/Basin.glb")


func _process(_dt: float) -> bool:
	var scene := BOWL.instantiate()
	root.add_child(scene)
	var obj := scene.find_children("*","MeshInstance3D",true,false)[0] as MeshInstance3D
	var mesh := obj.mesh
	assert(mesh.get_surface_count() == 1)
	var surface := mesh.surface_get_arrays(0)
	var points: PackedVector3Array = obj.global_transform * surface[Mesh.ARRAY_VERTEX]
	var faces: PackedInt32Array = surface[Mesh.ARRAY_INDEX]
	var data := FileAccess.open("res://imported.bin",FileAccess.WRITE)
	data.store_32(points.size())
	data.store_32(faces.size())
	data.store_buffer(points.to_byte_array())
	data.store_buffer(faces.to_byte_array())
	data.close()
	print("Imported ",points.size()," vertices and ",faces.size()/3," triangles")
	scene.free()
	quit()
	return true
