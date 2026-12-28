extends Control
## Test-only project. Read the three candidates from an actual browser
## screenshot. Return unfiltered reference PNGs from two larger viewports.

const HEADING := preload("res://art/barlow.woff2")
const BODY := preload("res://art/instrument.woff2")
const CUTS := [0,45,82,119]
const WIDTH := 222

class Sample extends Node2D:
	var zoom: float
	var factor: float
	var raster: float
	var compact: bool
	var body: Font
	var extent: Vector2

	func _draw() -> void:
		var split := roundf(CUTS[2]*zoom)*factor
		draw_rect(Rect2(Vector2.ZERO,extent),Color.BLACK)
		draw_rect(Rect2(0.,split,extent.x,extent.y-split),Color.WHITE)
		var scale_px := zoom*factor
		draw_set_transform(Vector2.ZERO,0.,Vector2.ONE*scale_px)
		var pixels := [29 if compact else 31,18,17]
		for i in 3:
			var face: Font = HEADING if i==0 else body
			var point := [Vector2(12.,33.),Vector2(12.,69.),Vector2(12.,106.)][i] as Vector2
			var title: String = ["TAKE THE CELL","Board the tender","Space"][i]
			var ink := Color.BLACK if i==2 else Color.WHITE
			draw_string(face,point,title,HORIZONTAL_ALIGNMENT_LEFT,-1,pixels[i],ink,3,TextServer.DIRECTION_AUTO,TextServer.ORIENTATION_HORIZONTAL,raster)

var backing: Vector2i
var body := FontVariation.new()
var surfaces := []
var snapshot: Dictionary
var settling := 0


func _ready() -> void:
	body.base_font = BODY
	body.variation_opentype = {"wght":630.0}


func _process(_dt: float) -> void:
	if backing != get_window().size:
		backing = get_window().size
		build()
		settling = 6
	if settling <= 0:
		return
	settling -= 1
	if not settling:
		for pair in surfaces:
			var png: PackedByteArray = pair[1].get_texture().get_image().save_png_to_buffer()
			snapshot[str(pair[0])+"x"] = Marshalls.raw_to_base64(png)
		JavaScriptBridge.get_interface("window").typePanel = JSON.stringify(snapshot)


func build() -> void:
	for node in get_children():
		remove_child(node)
		node.queue_free()
	surfaces.clear()
	var density: float = JavaScriptBridge.get_interface("window").devicePixelRatio
	var ui := maxf(1.,.854*size.x*density/maxf(backing.x,1.))
	ui = minf(ui,minf(size.x/470.,size.y/560.))
	var to_buffer := get_viewport().get_stretch_transform()
	var zoom := ui*to_buffer.x.x
	var compact := size.x/ui < 738.
	var extent := Vector2i(ceili(zoom*WIDTH),ceili(zoom*CUTS[-1]))
	var match_pixel := maxf(1.,ceilf(zoom*4.)*.25)
	var crops := []
	for i in 3:
		var px := Vector2i(9,9+i*(extent.y+4))
		var sample := Sample.new()
		sample.position = to_buffer.affine_inverse()*Vector2(px)
		sample.zoom = zoom
		sample.body = body
		sample.compact = compact
		sample.factor = 1./to_buffer.x.x
		sample.extent = Vector2(extent)/to_buffer.x.x
		sample.raster = [0.,2.,match_pixel][i]
		add_child(sample)
		crops.append([px.x,px.y,extent.x,extent.y])
	for factor in [4,3]:
		var viewport := SubViewport.new()
		viewport.size = extent*factor
		viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		viewport.gui_disable_input = true
		add_child(viewport)
		var sample := Sample.new()
		sample.zoom = zoom
		sample.body = body
		sample.compact = compact
		sample.factor = factor
		sample.extent = Vector2(extent*factor)
		sample.raster = zoom*factor
		viewport.add_child(sample)
		surfaces.append([factor,viewport])
	snapshot = {"backing":[backing.x,backing.y],"dpr":density,"zoom":zoom,"logical":[size.x,size.y],
		"raster":[0.,2.,match_pixel],"pixels":[29 if compact else 31,18,17],
		"crops":crops,"cuts":[0,roundi(CUTS[1]*zoom),roundi(CUTS[2]*zoom),extent.y],
		"godot":Engine.get_version_info().hash}
