extends SceneTree

const Visible = preload("res://visible_id.gd")


func _initialize() -> void:
    var source := FileAccess.open("res://cases.txt", FileAccess.READ)
    var n := 0
    while not source.eof_reached():
        var line := source.get_line()
        if line.is_empty():
            continue
        var a := line.split(" ")
        var ids := PackedInt32Array()
        for i in range(10, a.size()):
            ids.push_back(int(a[i]))
        var result := Visible.pick(ids, int(a[1]), int(a[2]), int(a[3]), int(a[4]), int(a[5]),
                int(a[6]), int(a[7]), int(a[8]), int(a[9]))
        if result != int(a[0]):
            print("GDScript mismatch at ", n, " with ", result)
            quit(1)
            return
        n += 1
    print("GDScript passed ", n)
    quit()
