"""One physical button, one action. Pure synthetic events. SPDX-License-Identifier: MIT"""

from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True)
class Binding:
    code: str
    primary_name: str
    navigation: str | None = None


@dataclass(frozen=True)
class Report:
    kind: Literal["down", "up", "blur", "focus"]
    code: str | None = None
    name: str | None = None
    repeat: bool | None = None
    held_on_entry: bool | None = None


@dataclass(frozen=True)
class Policy:
    label: str
    match: Literal["name", "either", "priority", "code"] = "code"
    use_repeat: bool = False
    on_return: Literal["clear", "previous", "all", "snapshot"] = "clear"


class Button:
    """Emit start/end for a hold. Losing focus cancels it without committing."""

    def __init__(self, binding: Binding, policy: Policy):
        self.binding = binding
        self.policy = policy
        self.held = False
        self.focused = True
        self.wait_for_up = False
        self.navigation_down = False

    def feed(self, event: Report) -> str:
        if event.kind == "blur":
            if not self.focused:
                return "-"
            self.focused = False
            rule = self.policy.on_return
            self.wait_for_up = rule == "all" or (rule == "previous" and self.held)
            self.navigation_down = False
            active, self.held = self.held, False
            return "cancel" if active else "-"

        if event.kind == "focus":
            if not self.focused and self.policy.on_return == "snapshot":
                if event.held_on_entry is None:
                    raise ValueError("This policy needs the physical state on return")
                self.wait_for_up = event.held_on_entry
            self.focused = True
            return "-"

        if not self.focused or not self._matches(event):
            return "-"

        if event.kind == "up":
            self.wait_for_up = False
            active, self.held = self.held, False
            return "end" if active else "-"

        if self.policy.use_repeat and event.repeat is None:
            raise ValueError("This policy needs an explicit repeat flag on every down")
        if self.held or self.wait_for_up or (self.policy.use_repeat and event.repeat):
            return "-"
        self.held = True
        return "start"

    def _matches(self, event: Report) -> bool:
        rule = self.policy.match
        if rule == "code":
            return event.code == self.binding.code
        if event.name == self.binding.primary_name:
            return True
        if rule == "name" or event.name is None or event.name != self.binding.navigation:
            return False
        if event.kind == "down":
            if rule == "priority":
                self.navigation_down = True
            return False
        # Either name can end the hold. Priority reserves the first navigation
        # up for an outstanding navigation down, if there was one.
        if rule == "priority" and self.navigation_down:
            self.navigation_down = False
            return False
        return True
