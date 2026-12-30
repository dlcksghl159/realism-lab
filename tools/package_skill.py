"""Produce a single portable skill. No dependencies or network access required."""

import hashlib
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "skills" / "realism-lab"
CONTENTS = (
    "SKILL.md",
    "LICENSE.txt",
    "agents/openai.yaml",
    "references/access.md",
    "references/actors.md",
    "references/animation.md",
    "references/build.md",
    "references/camera.md",
    "references/carrier.md",
    "references/clarity.md",
    "references/clearance.md",
    "references/contact.md",
    "references/controls.md",
    "references/detection.md",
    "references/direction.md",
    "references/diagnosis.md",
    "references/economy.md",
    "references/environment.md",
    "references/evidence.md",
    "references/feedback.md",
    "references/field-notes.jsonl",
    "references/findings.md",
    "references/genres.md",
    "references/geometry.md",
    "references/hearing.md",
    "references/history.md",
    "references/hud.md",
    "references/levels.md",
    "references/locale.md",
    "references/layers.md",
    "references/look.md",
    "references/markers.md",
    "references/menus.md",
    "references/morphs.md",
    "references/miniatures.md",
    "references/mirror.md",
    "references/keys.md",
    "references/linear.md",
    "references/transfer.md",
    "references/impact.md",
    "references/inventory.md",
    "references/optics.md",
    "references/path.md",
    "references/pixels.md",
    "references/platforms.md",
    "references/play.md",
    "references/playtest.md",
    "references/polish.md",
    "references/pouring.md",
    "references/release.md",
    "references/replay.md",
    "references/scouting.md",
    "references/selection.md",
    "references/shutter.md",
    "references/skin.md",
    "references/space.md",
    "references/stories.md",
    "references/stride.md",
    "references/variety.md",
    "references/strike.md",
    "references/surface.md",
    "references/teaching.md",
    "references/temporal.md",
    "references/tools.md",
    "references/visible.md",
    "scripts/TrackXZ.cs",
    "scripts/VisibleId.cs",
    "scripts/StrikeLedger.cs",
    "scripts/advect.mjs",
    "scripts/allocate.py",
    "scripts/alpha_mips.py",
    "scripts/bearing.gd",
    "scripts/bindings.mjs",
    "scripts/boom.mjs",
    "scripts/cadence.mjs",
    "scripts/carriage.mjs",
    "scripts/carrier.py",
    "scripts/cutout.mjs",
    "scripts/checkpoint.mjs",
    "scripts/clearance.py",
    "scripts/seat.py",
    "scripts/shutter.mjs",
    "scripts/scan.mjs",
    "scripts/pour.mjs",
    "scripts/pose_budget.py",
    "scripts/cue_pair.py",
    "scripts/cue_window.py",
    "scripts/distinguish.py",
    "scripts/distinguish.tsv",
    "scripts/shortlist.py",
    "scripts/shortlist.tsv",
    "scripts/shortlist-hits.tsv",
    "scripts/first_try.py",
    "scripts/first_try.tsv",
    "scripts/response.mjs",
    "scripts/follow.mjs",
    "scripts/swell.mjs",
    "scripts/strand.mjs",
    "scripts/variety.mjs",
    "scripts/morphs.mjs",
    "scripts/mattes.mjs",
    "scripts/coat.glsl",
    "scripts/compare.py",
    "scripts/contacts.py",
    "scripts/marker_compare.py",
    "scripts/aperture.mjs",
    "scripts/optics.mjs",
    "scripts/controls.py",
    "scripts/cues.py",
    "scripts/deck_motor.gd",
    "scripts/cover.mjs",
    "scripts/decisions.mjs",
    "scripts/edge_filter.glsl",
    "scripts/exposure.mjs",
    "scripts/footprint.mjs",
    "scripts/frame.html",
    "scripts/guide.html",
    "scripts/hud.html",
    "scripts/pen.html",
    "scripts/rays.py",
    "scripts/wake.html",
    "scripts/stick.html",
    "scripts/frame.mjs",
    "scripts/frames.py",
    "scripts/focus.mjs",
    "scripts/framing.mjs",
    "scripts/gltf_audit.py",
    "scripts/ground.py",
    "scripts/hearing.mjs",
    "scripts/hitstop.mjs",
    "scripts/hud.py",
    "scripts/ink.py",
    "scripts/input.mjs",
    "scripts/intent.mjs",
    "scripts/keys.mjs",
    "scripts/linear.mjs",
    "scripts/Look.cs",
    "scripts/layers.mjs",
    "scripts/look.gd",
    "scripts/look.mjs",
    "scripts/linear_track.gd",
    "scripts/lead.mjs",
    "scripts/light_match.py",
    "scripts/marker.mjs",
    "scripts/landmarks.mjs",
    "scripts/periodic.mjs",
    "scripts/pixelgrid.mjs",
    "scripts/conform.mjs",
    "scripts/playhead.mjs",
    "scripts/release.mjs",
    "scripts/mask-gap.mjs",
    "scripts/mesh_read.py",
    "scripts/mirror.mjs",
    "scripts/motor.mjs",
    "scripts/normal_field.py",
    "scripts/notes.py",
    "scripts/pan.mjs",
    "scripts/planes.mjs",
    "scripts/prompts.py",
    "scripts/puzzle.mjs",
    "scripts/radiance.mjs",
    "scripts/reading.mjs",
    "scripts/relief.py",
    "scripts/repeat_delta.py",
    "scripts/rigid_player.gd",
    "scripts/route_queue.gd",
    "scripts/selection.mjs",
    "scripts/sequence.mjs",
    "scripts/shells.mjs",
    "scripts/sight.py",
    "scripts/signals.mjs",
    "scripts/silhouette.py",
    "scripts/skin_tracks.gd",
    "scripts/morph_clip.gd",
    "scripts/stock.gd",
    "scripts/stock.mjs",
    "scripts/stride.mjs",
    "scripts/strike.mjs",
    "scripts/strike_ledger.gd",
    "scripts/strike_ledger.hpp",
    "scripts/support.mjs",
    "scripts/surface_points.py",
    "scripts/swing.mjs",
    "scripts/swing.gd",
    "scripts/swing_gate.gd",
    "scripts/temporal.py",
    "scripts/ticks.mjs",
    "scripts/track.mjs",
    "scripts/track_xz.gd",
    "scripts/track_xz.hpp",
    "scripts/turns.mjs",
    "scripts/twist.mjs",
    "scripts/visibility.py",
    "scripts/visible.mjs",
    "scripts/visible_id.gd",
    "scripts/visible_id.hpp",
    "scripts/waypoint.gd",
    "scripts/witness.py",
)


def files():
    sources = {}
    for name in CONTENTS:
        p = SOURCE / name
        if p.is_symlink() or not p.resolve().is_relative_to(SOURCE.resolve()):
            raise ValueError(f"Untrusted path: {name}")
        data = p.read_bytes().replace(b"\r\n", b"\n")
        data.decode("utf8")
        if not data or b"\0" in data:
            raise ValueError(f"Expected a text file: {name}")
        sources["realism-lab/" + name] = data
    return sources


def package(dest):
    contents = files()
    dest.mkdir(exist_ok=True, parents=True)
    target = dest / "realism-lab.zip"
    with zipfile.ZipFile(target, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for name, data in sorted(contents.items()):
            record = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            record.create_system = 3
            record.external_attr = 0o100644 << 16
            z.writestr(record, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(target) as z:
        if (
            z.testzip() is not None
            or z.namelist() != sorted(contents)
            or any(z.read(k) != v for k, v in contents.items())
        ):
            raise ValueError("Archive differs from sources")
    sha = hashlib.sha256(target.read_bytes()).hexdigest()
    (dest / "realism-lab.zip.sha256").write_bytes(f"{sha}  {target.name}\n".encode())
    return sha


if __name__ == "__main__":
    print(package(ROOT / "dist"), " dist/realism-lab.zip")
