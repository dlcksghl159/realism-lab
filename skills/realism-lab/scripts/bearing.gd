extends RefCounted
## Symmetric perspective camera. Return the HUD point in XY and the
## outward cue direction in ZW, or (0,0) there for a visible target.


static func project(camera: Camera3D, at: Vector3, bounds: Vector2) -> Vector4:
	var p := camera.get_camera_transform().affine_inverse()*at
	var clip := camera.get_camera_projection()*Vector4(p.x,p.y,p.z,1.)
	var center := bounds*.5
	var safe := (center-Vector2(40.,42.)).maxf(1.)
	# A point inside the near clip distance can still be in front of the
	# eye. Preserve the undivided sign for every direction at the edge.
	var delta := Vector2(clip.x,-clip.y)*center
	var limit := maxf(absf(delta.x)/safe.x,absf(delta.y)/safe.y)
	if clip.w>=camera.near and limit<=clip.w:
		var point := center+delta/clip.w
		return Vector4(point.x,point.y,0.,0.)
	if limit<.000001:
		return Vector4(center.x,center.y+safe.y,0.,1.)
	var edge := center+delta/limit
	var arrow := delta.normalized()
	return Vector4(edge.x,edge.y,arrow.x,arrow.y)
