extends Node3D
## The waterline is built in metres around the course.
## One instanced draw per rock shape, one batch of single-plane trees.

const SITE = preload("res://art/boulders.json")
const STONE = preload("res://art/Stones.glb")
const COAST = preload("res://art/Islands.glb")
const TREES = preload("res://art/Grove.glb")
const BANK = preload("res://shaders/bank.gdshader")
var leaves: ShaderMaterial
var forest: MeshInstance3D


func place(source: PackedScene, material: Material) -> MeshInstance3D:
	var scene := source.instantiate()
	add_child(scene)
	var node := scene.find_children("*","MeshInstance3D",true,false).front() as MeshInstance3D
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.lod_bias = 40.
	node.material_override = material
	return node


func stones() -> void:
	var rocks := ShaderMaterial.new()
	rocks.shader = BANK
	rocks.set_shader_parameter("boulder",true)
	rocks.set_shader_parameter("diffuse_map",preload("res://art/moss.webp"))
	rocks.set_shader_parameter("crinkle",preload("res://art/fissures.webp"))
	var prefab := STONE.instantiate() as Node3D
	for obj in prefab.find_children("*","MeshInstance3D",true,false):
		var group: Array = SITE.data[obj.name]
		var set_up := MultiMesh.new()
		set_up.transform_format = MultiMesh.TRANSFORM_3D
		set_up.mesh = obj.mesh
		set_up.instance_count = group.size()
		for i in group.size():
			var a: Array = group[i]
			var orientation := Basis.from_euler(Vector3(a[3],a[4],a[5]))
			var pose := orientation*Basis.from_scale(Vector3(a[6],a[7],a[8]))
			set_up.set_instance_transform(i,Transform3D(pose,Vector3(a[0],a[1],a[2])))
		var batch := MultiMeshInstance3D.new()
		batch.multimesh = set_up
		batch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		batch.material_override = rocks
		add_child(batch)
	prefab.free()


func _ready() -> void:
	var rock := ShaderMaterial.new()
	rock.shader = BANK
	rock.set_shader_parameter("diffuse_map",preload("res://art/pigment.webp"))
	rock.set_shader_parameter("crinkle",preload("res://art/slopes.png"))
	place(COAST,rock)
	stones()
	leaves = ShaderMaterial.new()
	leaves.shader = preload("res://shaders/needles.gdshader")
	leaves.set_shader_parameter("forest",preload("res://art/fir.png"))
	forest = place(TREES,leaves)
