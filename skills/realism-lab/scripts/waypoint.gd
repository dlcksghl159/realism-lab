extends RefCounted
## Integer centres in HUD coordinates. Include the tip, stroke and a small gap.
const HALF := 42.
const RESISTANCE := .42


static func place(bounds: Vector2, target: Vector2, clipped: bool, occupied: Array[Rect2],
		previous := Vector2.INF) -> Vector2:
	var ideal := target if clipped else target+Vector2(0.,-45.)
	if previous.is_finite():
		ideal = (ideal+RESISTANCE*previous)/(1.+RESISTANCE)
	var start := Vector2.ONE*HALF
	var end := (bounds-start).floor()
	if end.x<start.x or end.y<start.y:
		return Vector2.INF
	var near := ideal.round().clamp(start,end)
	if open_slot(near,occupied):
		return near
	# Between successive expanded rectangle edges, the active blockers
	# are fixed. A nearest legal point lies at the preferred coordinate
	# or on the first legal integer outside an edge on each axis.
	var xs := {near.x:true}
	var ys := {near.y:true}
	for block in occupied:
		xs[floorf(block.position.x-HALF)] = true
		xs[ceilf(block.end.x+HALF)] = true
		ys[floorf(block.position.y-HALF)] = true
		ys[ceilf(block.end.y+HALF)] = true
	var best := INF
	var winner := Vector2.INF
	for x in xs:
		if x<start.x or x>end.x:
			continue
		for y in ys:
			if y<start.y or y>end.y:
				continue
			var p := Vector2(x,y)
			var d := p.distance_squared_to(ideal)
			if d<best and open_slot(p,occupied):
				best = d
				winner = p
	return winner


static func open_slot(p: Vector2, occupied: Array[Rect2]) -> bool:
	for r in occupied:
		if p.x>r.position.x-HALF and p.x<r.end.x+HALF and p.y>r.position.y-HALF and p.y<r.end.y+HALF:
			return false
	return true


static func clear_link(a: Vector2, b: Vector2, occupied: Array[Rect2]) -> bool:
	for r in occupied:
		var box := r.grow(6.)
		if box.has_point(a) or box.has_point(b):
			return false
		var p := box.position
		var q := box.end
		for side in [[p,Vector2(p.x,q.y)],[p,Vector2(q.x,p.y)],[q,Vector2(p.x,q.y)],[q,Vector2(q.x,p.y)]]:
			if Geometry2D.segment_intersects_segment(a,b,side[0],side[1]) != null:
				return false
	return true
