# Read back the imported mesh. No renderer or external project dependencies.
extends SceneTree

var stream: FileAccess


func append(bytes: PackedByteArray) -> Array:
	var start := stream.get_position()
	stream.store_buffer(bytes)
	return [start, bytes.size()]


func extract(name: String) -> Dictionary:
	var tree: Node = (load("res://models/" + name) as PackedScene).instantiate()
	var list = {}
	var textures = {}
	for piece in tree.find_children("*", "MeshInstance3D", true, false):
		var mesh := piece.mesh as ArrayMesh
		assert(not list.has(piece.name))
		var groups := []
		for i in mesh.get_surface_count():
			var a := mesh.surface_get_arrays(i)
			var m := mesh.surface_get_material(i) as StandardMaterial3D
			assert(m.ao_enabled and m.ao_texture and not m.ao_on_uv2)
			assert(m.ao_texture_channel == BaseMaterial3D.TEXTURE_CHANNEL_RED)
			assert(m.vertex_color_use_as_albedo and not m.vertex_color_is_srgb)
			if m.roughness_texture:
				assert(
					(
						m.roughness_texture == m.metallic_texture
						and m.roughness_texture == m.ao_texture
					)
				)
				assert(m.roughness_texture_channel == BaseMaterial3D.TEXTURE_CHANNEL_GREEN)
				assert(m.metallic_texture_channel == BaseMaterial3D.TEXTURE_CHANNEL_BLUE)
			var key := str(m.ao_texture.get_instance_id())
			if not textures.has(key):
				var img := m.ao_texture.get_image()
				assert(img and not img.is_compressed())
				img.convert(Image.FORMAT_RGB8)
				textures[key] = {
					"w": img.get_width(),
					"h": img.get_height(),
					"levels": img.get_mipmap_count(),
					"pixels": append(img.get_data())
				}
			(
				groups
				. append(
					{
						"texture": textures[key],
						"mapped": m.roughness_texture != null,
						"rough": m.roughness,
						"metal": m.metallic,
						"points": append(a[Mesh.ARRAY_VERTEX].to_byte_array()),
						"color": append(a[Mesh.ARRAY_COLOR].to_byte_array()),
						"uv": append(a[Mesh.ARRAY_TEX_UV].to_byte_array()),
						"index": append(a[Mesh.ARRAY_INDEX].to_byte_array()),
					}
				)
			)
		list[piece.name] = groups
	tree.free()
	return list


func _initialize():
	var files: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://models.json"))
	var report := {"build": Engine.get_version_info().string, "models": {}}
	stream = FileAccess.open("res://paint.bin", FileAccess.WRITE)
	for item in files.models:
		report.models[item.name] = extract(item.name)
	stream.close()
	var out := FileAccess.open("res://readback.json", FileAccess.WRITE)
	out.store_string(JSON.stringify(report))
	out.close()
	print("Extracted ", report.models.size(), " models")
	quit()
