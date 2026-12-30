"""Two tiny controls for a local game. The host decides who is assigned to each seat."""

from dataclasses import dataclass

Axes = tuple[int, int]
ZERO = (0, 0)


class Stick:
    """Consume mapped samples. None means unavailable. The host defines neutral."""

    def __init__(self, policy="center"):
        if policy not in ("carry", "center", "split"):
            raise ValueError(policy)
        self.split = policy == "split"
        self.x_ready = self.y_ready = policy == "carry"

    def step(self, axes: Axes | None) -> Axes:
        if axes is None:
            return ZERO  # No output. Missing data cannot open a gate.
        x, y = axes
        if self.split:
            self.x_ready |= x == 0
            self.y_ready |= y == 0
        elif (x, y) == ZERO:
            self.x_ready = self.y_ready = True
        return (x if self.x_ready else 0, y if self.y_ready else 0)


@dataclass(frozen=True, eq=False)
class Visit:
    """One uninterrupted assignment and role. Object identity matters."""

    source: int
    seat: int


@dataclass
class Packet:
    visit: Visit
    axes: Axes
    press: bool
    spent: bool = False


class Router:
    """One logical source per seat. Group intentional co-controls upstream."""

    def __init__(self):
        self.active = {}
        self.sticks = {}
        self.released = {}

    def _start(self, source, seat, policy):
        visit = Visit(source, seat)
        stick = Stick(policy)
        self.active[source] = visit
        self.sticks[source] = stick
        self.released[source] = False
        return visit

    def assign(self, source, seat):
        """Install an already confirmed pairing. Start with both controls disarmed."""
        if source is None or seat is None:
            raise ValueError("Confirm both the source and the seat")
        if any(v.seat == seat and v.source != source for v in self.active.values()):
            raise ValueError("Seat is already assigned")
        return self._start(source, seat, "center")

    def current(self, visit):
        return visit is not None and self.active.get(visit.source) is visit

    def retire(self, visit):
        if self.current(visit):
            for table in (self.active, self.sticks, self.released):
                del table[visit.source]

    def suspend(self):
        for visit in list(self.active.values()):
            self.retire(visit)

    def change_role(self, visit, policy):
        """Call on a separate, deliberate mode choice. Consume its activation first."""
        if self.current(visit):
            return self._start(visit.source, visit.seat, policy)

    def toggle_sample(self, visit, axes, down, next_policy):
        """A mode button on the same stick. Switch before applying this tick's axes once."""
        if not self.current(visit):
            return None, None
        if down is True and self.released[visit.source]:
            visit = self.change_role(visit, next_policy)
        return visit, self.sample(visit, axes, down)

    def sample(self, visit, axes: Axes | None, down: bool | None):
        """Stamp at collection. down is a complete button state or unknown."""
        if self.current(visit):
            source = visit.source
            press = down is True and self.released[source]
            self.released[source] = down is False
            return Packet(visit, self.sticks[source].step(axes), press)

    def deliver(self, packet):
        """Consume once in queue order. Test the original owner again at use."""
        if packet is not None and not packet.spent and self.current(packet.visit):
            packet.spent = True
            return packet.visit.seat, packet.axes, packet.press
