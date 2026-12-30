"""Integer geometry for two stops seen through a second, external view."""

from dataclasses import dataclass
from itertools import product
from typing import NamedTuple

Point = tuple[int, int]


class Box(NamedTuple):
    left: int
    top: int
    right: int
    bottom: int

    @property
    def size(self) -> Point:
        return self.right - self.left, self.bottom - self.top

    def losses(self, item: "Box") -> tuple[int, int, int, int]:
        """How far each side of item extends beyond this view, in source pixels."""
        return (
            max(0, self.left - item.left),
            max(0, self.top - item.top),
            max(0, item.right - self.right),
            max(0, item.bottom - self.bottom),
        )

    def contains(self, item: "Box") -> bool:
        return not any(self.losses(item))


def intersection(*boxes: Box) -> Box:
    left, top, right, bottom = zip(*boxes, strict=True)
    x, y = max(left), max(top)
    return Box(x, y, max(x, min(right)), max(y, min(bottom)))


def centered(p: Point, size: Point) -> Box:
    x, y = p
    w, h = size
    return Box(x - w // 2, y - h // 2, x + w // 2, y + h // 2)


def shift(view: Box, *items: Box) -> Point:
    """Smallest signed pan that brings all requested rectangles inside a fixed size view."""
    left, top, right, bottom = zip(*items, strict=True)
    x0, y0 = max(right) - view.right, max(bottom) - view.bottom
    x1, y1 = min(left) - view.left, min(top) - view.top
    if x0 > x1 or y0 > y1:
        raise ValueError("No joint fit")
    return min(x1, max(0, x0)), min(y1, max(0, y0))


SCREEN = Box(0, 0, 960, 540)
MIDDLE = (480, 270)
SIZE = (320, 180)
CELL = (56, 24)
VIEWS = ("whole", "parked", "midway", "centered", "edge")
LAYOUTS = ("row", "stack")
SCENES = ("board", "shelf")
INSETS = range(73)


@dataclass(frozen=True)
class Route:
    name: str
    excursion: Point
    board: Point
    shelf: tuple[int, int, int]

    @property
    def across(self) -> bool:
        return self.board[1] == MIDDLE[1]


ROUTES = (
    Route("west", (200, 270), (288, 270), (-4, 0, 9)),
    Route("east", (760, 270), (672, 270), (8, 0, 18)),
    Route("north", (480, 106), (480, 162), (0, 3, 12)),
    Route("south", (480, 434), (480, 378), (0, -2, 8)),
)


def project(p: tuple[int, int, int]) -> Point:
    """The five shelf locations have integral projections on this exact pixel grid."""
    x, y, z = p
    if z <= 0 or 432 * x % z or 432 * y % z:
        raise ValueError("Expected a positive depth and an integer anchor")
    return 480 + 432 * x // z, 270 - 432 * y // z


def arrange(p: Point, across: bool, layout: str) -> Box:
    x, y = p
    cw, ch = CELL
    w, h = {"row": (2 * cw, ch), "stack": (cw, 2 * ch)}[layout]
    if across:
        return centered((x, y + 16 + h // 2), (w, h))
    return centered((x + 16 + w // 2, y), (w, h))


def clipped_origin(x: int, y: int) -> Box:
    w, h = SIZE
    x = max(0, min(SCREEN.right - w, x))
    y = max(0, min(SCREEN.bottom - h, y))
    return Box(x, y, x + w, y + h)


def follow(view: Box, p: Point, inset: int) -> Box:
    if not 0 <= inset <= min(view.size) // 2:
        raise ValueError("Pointer inset does not fit")
    dx, dy = shift(view, centered(p, (2 * inset, 2 * inset)))
    return clipped_origin(view.left + dx, view.top + dy)


@dataclass(frozen=True)
class Stop:
    name: str
    view: Box
    marker: Box
    label: Box

    @property
    def fits(self) -> bool:
        return self.view.contains(self.marker) and self.view.contains(self.label)

    @property
    def pan(self) -> Point:
        return shift(self.view, self.marker, self.label)


def inspect(scene: str, route: Route, layout: str, mode: str, inset: int = 0) -> tuple[Stop, Stop]:
    if scene not in SCENES or mode not in VIEWS or (mode != "edge" and inset):
        raise ValueError("Unknown scene, view or inset")
    middle = MIDDLE if scene == "board" else project((0, 0, 10))
    far = route.board if scene == "board" else project(route.shelf)
    view = centered(middle, SIZE)
    if mode == "whole":
        view = SCREEN
    if mode == "midway":
        view = centered(tuple((a + b) // 2 for a, b in zip(middle, far, strict=True)), SIZE)
    if mode == "edge":
        view = follow(view, route.excursion, inset)

    def select(name: str, p: Point) -> Stop:
        nonlocal view
        if mode == "centered":
            view = clipped_origin(p[0] - SIZE[0] // 2, p[1] - SIZE[1] // 2)
        if mode == "edge":
            view = follow(view, p, inset)
        return Stop(name, view, centered(p, (16, 16)), arrange(p, route.across, layout))

    return select("far", far), select("middle", middle)


def pinned(stops: tuple[Stop, Stop]) -> tuple[Stop, Stop]:
    """After the first comparison, keep inspecting the middle selection during the same motion."""
    far, middle = stops
    return Stop(far.name, far.view, middle.marker, middle.label), middle


def trials():
    """Both matched scenes give this same table. The checker verifies equality."""
    yield (
        "from layout view stop x0 y0 x1 y1 marker_fits over_L over_T over_R over_B "
        "pan_X pan_Y fits pinned_fits"
    ).replace(" ", "\t")
    for route, layout, mode in product(ROUTES, LAYOUTS, VIEWS):
        stops = inspect("board", route, layout, mode)
        for s, keep in zip(stops, pinned(stops), strict=True):
            row = (
                route.name,
                layout,
                mode,
                s.name,
                *s.view,
                int(s.view.contains(s.marker)),
                *s.view.losses(s.label),
                *s.pan,
                int(s.fits),
                int(keep.fits),
            )
            yield "\t".join(map(str, row))


def sweep():
    """Intersect the opposite approaches at the middle, once for each direction."""
    yield "inset\tcommon_width\tacross_row\tacross_stack\tcommon_height\tcolumn_row\tcolumn_stack"
    for m in INSETS:
        row = [m]
        for axis, pair in enumerate((ROUTES[:2], ROUTES[2:])):
            for layout in LAYOUTS:
                stops = [inspect("board", r, layout, "edge", m)[1] for r in pair]
                if layout == "row":
                    row.append(intersection(*(s.view for s in stops)).size[axis])
                row.append(int(all(s.fits for s in stops)))
        yield "\t".join(map(str, row))
