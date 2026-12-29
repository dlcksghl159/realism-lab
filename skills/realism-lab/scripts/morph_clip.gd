extends RefCounted
## Read a clip at its stored times on a fresh Godot GLTFDocument scene. See carrier.md.
## For a trusted, validated rigid hierarchy, named morphs and LINEAR or STEP keys.
## The caller owns the stage and clock. No AnimationPlayer drives this instance.

var duration := 0.0
var extra_shapes := 0
var sample_bytes := 0
var _parts: Array[Part] = []
var _channels: Array[Channel] = []


class Part:
	var node: Node3D
	var position: Vector3
	var rotation: Quaternion
	var scale: Vector3
	var mesh: ArrayMesh
	var partner := PackedInt32Array()
	var box: AABB
	var fields := {}


class Channel:
	var part: Part
	var field: String
	var stepped: bool
	var time: PackedFloat32Array
	var data: PackedFloat32Array
	var width: int

	func xyz(start: int) -> Vector3:
		return Vector3(data[start], data[start + 1], data[start + 2])

	func quat(start: int) -> Quaternion:
		var v := xyz(start)
		return Quaternion(v.x, v.y, v.z, data[start + 3]).normalized()

	func apply(t: float) -> void:
		# Find the first later key. Never round the query to float32 before the test.
		var lo := 0
		var hi := time.size()
		while lo < hi:
			var mid := (lo + hi) >> 1
			if time[mid] <= t:
				lo = mid + 1
			else:
				hi = mid
		var a := maxi(lo - 1, 0)
		var b := a if stepped else mini(lo, time.size() - 1)
		var mix := 0.0 if a == b else (t - time[a]) / (time[b] - time[a])
		a *= width
		b *= width
		match field:
			"translation":
				part.position = xyz(a).lerp(xyz(b), mix)
			"rotation":
				part.rotation = quat(a).slerp(quat(b), mix).normalized()
			"scale":
				part.scale = xyz(a).lerp(xyz(b), mix)
			"weights":
				var target := part.node as MeshInstance3D
				for j in width:
					var w := lerpf(data[a + j], data[b + j], mix)
					target.set_blend_shape_value(j, w)
					if part.partner[j] >= 0:
						target.set_blend_shape_value(part.partner[j], -w)


## Sample a time in seconds. Outside each channel use the nearest endpoint.
## Wrap the clock at the call site for a loop. Both directions use forward STEP rules.
func seek(t: float) -> bool:
	if not is_finite(t):
		return false
	for part in _parts:
		if not is_instance_valid(part.node):
			return false
		if part.mesh and (part.node as MeshInstance3D).mesh != part.mesh:
			return false
	for channel in _channels:
		channel.apply(t)
	for part in _parts:
		var basis := Basis(part.rotation) * Basis.from_scale(part.scale)
		part.node.transform = Transform3D(basis, part.position)
	return true


static func _block(state: GLTFState, ref: int, type: String, width: int) -> PackedByteArray:
	var doc := state.json
	var empty := PackedByteArray()
	if ref < 0 or ref >= doc.accessors.size():
		return empty
	var acc: Dictionary = doc.accessors[ref]
	if acc.type != type or acc.componentType != 5126 or acc.has("sparse") or acc.get("normalized", false):
		return empty
	var vi := int(acc.get("bufferView", -1))
	if vi < 0 or vi >= doc.bufferViews.size():
		return empty
	var view: Dictionary = doc.bufferViews[vi]
	var bi := int(view.buffer)
	var buffers := state.get_buffers()
	if bi < 0 or bi >= buffers.size() or view.has("byteStride") or view.has("extensions"):
		return empty
	var src: PackedByteArray = buffers[bi]
	var offset := int(view.get("byteOffset", 0))
	var first := offset + int(acc.get("byteOffset", 0))
	var end := first + 4 * width * int(acc.count)
	if first < offset or first < 0 or first % 4 or end <= first:
		return empty
	if end > src.size() or end > offset + int(view.byteLength):
		return empty
	return src.slice(first, end)


static func _vectors(state: GLTFState, ref: int) -> PackedVector3Array:
	var xyz := _block(state, ref, "VEC3", 3).to_float32_array()
	var values := PackedVector3Array()
	@warning_ignore("integer_division")
	values.resize(xyz.size() / 3)
	for i in values.size():
		values[i] = Vector3(xyz[i * 3], xyz[i * 3 + 1], xyz[i * 3 + 2])
	return values


static func _uniform(v: Vector3) -> bool:
	return v.is_finite() and v.x > 0.0 and v.x == v.y and v.x == v.z


static func _pair(n: Vector3, d: Vector3) -> Vector3:
	# Return the midpoint of a chord of the unit sphere with vector d.
	if d.length_squared() == 0.0:
		return n.normalized()
	var axis := d.normalized()
	var r := axis.cross(n.cross(axis))
	if r.length_squared() < 0.00000001:
		r = axis.cross(Vector3.UP if absf(axis.y) < 0.9 else Vector3.RIGHT)
	return r.normalized() * sqrt(maxf(0.0, 1.0 - 0.25 * d.length_squared()))


func _shapes(state: GLTFState, c: Channel, node: Dictionary, paired: bool) -> bool:
	var part := c.part
	var dest := part.node as MeshInstance3D
	if not dest or dest.skin or not dest.mesh is ArrayMesh or not node.has("mesh"):
		return false
	var mesh := dest.mesh as ArrayMesh
	var input: Dictionary = state.json.meshes[node.mesh]
	if input.primitives.size() != 1 or mesh.get_surface_count() != 1:
		return false
	if mesh.blend_shape_mode != Mesh.BLEND_SHAPE_MODE_NORMALIZED:
		return false
	var surface: Dictionary = input.primitives[0]
	var names: Array = input.get("extras", {}).get("targetNames", [])
	if surface.get("mode", 4) != 4 or not surface.has("targets"):
		return false
	if names.size() != c.width or surface.targets.size() != c.width:
		return false
	for j in c.width:
		if mesh.get_blend_shape_name(j) != StringName(names[j]):
			return false
	part.mesh = mesh
	part.partner.resize(c.width)
	part.partner.fill(-1)
	if not paired:
		return true
	var mat := dest.get_active_material(0)
	if mat and (not mat is BaseMaterial3D or mat.normal_enabled):
		return false
	var base := mesh.surface_get_arrays(0)
	var shapes := mesh.surface_get_blend_shape_arrays(0)
	if shapes.size() != c.width or not base[Mesh.ARRAY_NORMAL]:
		return false
	var p: PackedVector3Array = base[Mesh.ARRAY_VERTEX]
	var n: PackedVector3Array = base[Mesh.ARRAY_NORMAL]
	var xyz := _vectors(state, surface.attributes.get("POSITION", -1))
	var nor := _vectors(state, surface.attributes.get("NORMAL", -1))
	if xyz.size() != p.size() or nor.size() != p.size() or n.size() != p.size():
		return false
	for v in p.size():
		if not xyz[v].is_finite() or not nor[v].is_finite():
			return false
		if xyz[v].distance_to(p[v]) > 1.0e-6 or nor[v].distance_to(n[v]) > 0.0003:
			return false
	var out := ArrayMesh.new()
	out.blend_shape_mode = mesh.blend_shape_mode
	for name in names:
		out.add_blend_shape(name)
	var lower := p.duplicate()
	var upper := p.duplicate()
	for j in c.width:
		var spec: Dictionary = surface.targets[j]
		if spec.has("TANGENT"):
			return false
		# Bound the signed, simultaneous position deltas over all keys of this clip.
		var lo := 0.0
		var hi := 0.0
		for index in range(j, c.data.size(), c.width):
			lo = minf(lo, c.data[index])
			hi = maxf(hi, c.data[index])
		if not shapes[j][Mesh.ARRAY_VERTEX]:
			return false
		var end: PackedVector3Array = shapes[j][Mesh.ARRAY_VERTEX]
		var delta := _vectors(state, spec.get("POSITION", -1))
		if end.size() != p.size() or (spec.has("POSITION") and delta.size() != p.size()):
			return false
		for v in p.size():
			var d := delta[v] if not delta.is_empty() else Vector3.ZERO
			if not d.is_finite() or (xyz[v] + d).distance_to(end[v]) > 1.0e-6:
				return false
			var u := (end[v] - p[v]) * lo
			var w := (end[v] - p[v]) * hi
			lower[v] += u.min(w)
			upper[v] += u.max(w)
		if not spec.has("NORMAL"):
			continue
		if not shapes[j][Mesh.ARRAY_NORMAL]:
			return false
		var dn := _vectors(state, spec.NORMAL)
		var direction: PackedVector3Array = shapes[j][Mesh.ARRAY_NORMAL]
		if dn.size() != n.size() or direction.size() != n.size():
			return false
		var use_pair := false
		for v in n.size():
			var raw := nor[v] + dn[v]
			if not dn[v].is_finite() or dn[v].length_squared() > 4.0:
				return false
			if raw.normalized().distance_to(direction[v]) > 0.0003:
				return false
			if absf(raw.length_squared() - 1.0) > 0.0001:
				use_pair = true
		if not use_pair:
			continue
		# With weights +w and -w these unit directions contribute w * dn.
		# Leave the second position and tangent at rest.
		var first := PackedVector3Array()
		var second := PackedVector3Array()
		first.resize(p.size())
		second.resize(p.size())
		for v in p.size():
			var mid := _pair(nor[v], dn[v])
			first[v] = mid + dn[v] * 0.5
			second[v] = mid - dn[v] * 0.5
		var partner: Array = []
		partner.resize(Mesh.ARRAY_MAX)
		partner[Mesh.ARRAY_VERTEX] = p
		partner[Mesh.ARRAY_NORMAL] = second
		partner[Mesh.ARRAY_TANGENT] = base[Mesh.ARRAY_TANGENT]
		shapes[j][Mesh.ARRAY_NORMAL] = first
		part.partner[j] = shapes.size()
		var new_name := "Normal partner " + str(j)
		if new_name in names:
			return false
		out.add_blend_shape(new_name)
		shapes.append(partner)
		extra_shapes += 1
	var bounds := mesh.get_aabb()
	for v in p.size():
		bounds = bounds.expand(lower[v]).expand(upper[v])
	part.box = bounds.grow(1.0e-5)
	if shapes.size() > c.width:
		out.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, base, shapes)
		if out.get_surface_count() != 1 or out.get_blend_shape_count() != shapes.size():
			return false
		out.surface_set_material(0, mesh.surface_get_material(0))
		part.mesh = out
	return true


static func _rest_scale(v: Vector3) -> bool:
	# Reading a rotation back out of a single-precision Basis can vary an axis by one ULP.
	return v.is_finite() and v[v.min_axis_index()] > 0.0 \
			and is_equal_approx(v.x, v.y) and is_equal_approx(v.x, v.z)


func _prepare(state: GLTFState, stage: Node, paired: bool, index: int) -> bool:
	var doc := state.json
	if index < 0 or index >= doc.get("animations", []).size() or state.create_animations:
		return false
	if doc.has("skins") or doc.has("extensionsRequired") or not doc.has("scenes"):
		return false
	var parts := {}
	var roots: Array = doc.scenes[doc.get("scene", 0)].nodes
	var todo: Array = []
	for id in roots:
		todo.push_back([id, stage])
	while not todo.is_empty():
		var visit: Array = todo.pop_back()
		var ref := int(visit[0])
		var spec: Dictionary = doc.nodes[ref]
		var name: String = spec.get("name", "")
		if parts.has(ref) or name.is_empty() or name.validate_node_name() != name:
			return false
		var obj: Node3D = visit[1].get_node_or_null(NodePath(name)) as Node3D
		if not obj or spec.has("matrix") or not _rest_scale(obj.scale):
			return false
		var p := Part.new()
		p.node = obj
		p.position = obj.position
		p.rotation = obj.quaternion
		p.scale = obj.scale
		parts[ref] = p
		for child in spec.get("children", []):
			todo.push_back([child, obj])
	var clip: Dictionary = doc.animations[index]
	var types := {"translation": "VEC3", "scale": "VEC3", "rotation": "VEC4", "weights": "SCALAR"}
	for input in clip.channels:
		var id := int(input.target.get("node", -1))
		var key: String = input.target.path
		if not parts.has(id) or not types.has(key):
			return false
		var part: Part = parts[id]
		if part.fields.has(key):
			return false
		if part.fields.is_empty():
			_parts.append(part)
		part.fields[key] = true
		var sample: Dictionary = clip.samplers[input.sampler]
		var method: String = sample.get("interpolation", "LINEAR")
		if method not in ["LINEAR", "STEP"]:
			return false
		var c := Channel.new()
		c.part = part
		c.field = key
		c.stepped = method == "STEP"
		c.time = _block(state, sample.input, "SCALAR", 1).to_float32_array()
		c.width = 4 if key == "rotation" else 3
		if key == "weights":
			if not part.node is MeshInstance3D:
				return false
			c.width = (part.node as MeshInstance3D).get_blend_shape_count()
		var count := 1 if key == "weights" else c.width
		c.data = _block(state, sample.output, types[key], count).to_float32_array()
		if c.time.is_empty() or c.width < 1 or c.data.size() != c.width * c.time.size():
			return false
		for x in c.data:
			if not is_finite(x):
				return false
		var last := -1.0
		for j in c.time.size():
			var t := c.time[j]
			if not is_finite(t) or t < 0.0 or t <= last:
				return false
			last = t
			if key == "scale" and not _uniform(c.xyz(j * 3)):
				return false
			if key == "rotation":
				var length2 := c.xyz(j * 4).length_squared() + c.data[j * 4 + 3] ** 2
				if absf(length2 - 1.0) > 0.0001:
					return false
		if key == "weights" and not _shapes(state, c, doc.nodes[id], paired):
			return false
		sample_bytes += 4 * (c.time.size() + c.data.size())
		duration = maxf(last, duration)
		_channels.append(c)
	for p in parts.values():
		if p.node is MeshInstance3D and p.node.get_blend_shape_count() and not p.mesh:
			return false
	return not _channels.is_empty()


## Call after generate_scene with state.create_animations = false. Fresh scene only.
## No edits on an unsupported input. On success sets the first pose on the instance.
static func bind_clip(state: GLTFState, stage: Node, paired := false, index := 0):
	if not state or not stage:
		return null
	var result = new()
	if not result._prepare(state, stage, paired, index):
		return null
	for part in result._parts:
		if part.mesh and paired:
			part.node.mesh = part.mesh
			part.node.custom_aabb = part.box
	result.seek(0.0)
	return result
