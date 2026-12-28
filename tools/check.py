"""Offline integrity and regression checks. Runs with the Python standard library."""

import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
CHECKS = (
    "tools/credits.py",
    "studies/discovery/analyze.py",
    "studies/intake/analyze.py",
    "studies/filter/analyze.py",
    "studies/foliage/analyze.py",
    "studies/sweep/analyze.py",
    "studies/reflect/analyze.py",
    "studies/reflect/offaxis.py",
    "studies/direction/replay.py",
    "studies/runtime/analyze.py",
    "studies/motion/analyze.py",
    "studies/motion/masks.py",
    "studies/ground/replay.py",
    "studies/ground/timings.py",
    "studies/ground/wheel_data.py",
    "studies/ground/verify_media.py",
    "web/ground_data.py",
    "studies/light/replay.py",
    "studies/light/compare_readers.py",
    "studies/light/gauge.py",
    "studies/light/precision.py",
    "studies/light/fresh.py",
    "studies/light/sun.py",
    "studies/light/smooth.py",
    "studies/light/energy.py",
    "studies/light/transfer.py",
    "studies/light/mount_scores.py",
    "studies/light/transport.py",
    "studies/light/correction.py",
    "studies/light/gpu.py",
    "studies/light/window_scores.py",
    "studies/light/bounce_scores.py",
    "studies/light/cache_test.py",
    "studies/light/crema.py",
    "studies/light/inverse.py",
    "studies/light/crema_image.py",
    "studies/light/offsets.py",
    "studies/light/advect_stats.py",
    "studies/light/movie_check.py",
    "studies/light/verify_media.py",
    "web/light_data.py",
    "studies/play/freeze.py",
    "studies/play/highlights.py",
    "studies/play/displays.py",
    "studies/play/rebake.py",
    "studies/play/repeat.py",
    "studies/play/present.py",
    "studies/play/ray_scores.py",
    "studies/play/move_scores.py",
    "studies/play/frame_scores.py",
    "studies/play/integer.py",
    "studies/play/exchange.py",
    "studies/play/triangles.py",
    "studies/play/overlay.py",
    "studies/route/delivery.py",
    "studies/route/filter_scores.py",
    "studies/route/shot_scores.py",
    "studies/route/layout.py",
    "studies/route/contrast.py",
    "studies/route/gallery.py",
    "studies/route/cost_scores.py",
    "studies/landing/score.py",
    "studies/landing/handover.py",
    "studies/docks/edge_score.py",
    "studies/docks/gait.py",
    "studies/docks/markers.py",
    "studies/docks/guide_score.py",
    "studies/docks/bearing_score.py",
    "studies/docks/guide_figure.py",
    "studies/docks/type_score.py",
    "studies/docks/water.py",
    "studies/docks/water_figure.py",
    "studies/docks/budget_score.py",
    "studies/docks/span_score.py",
    "studies/docks/budget_figure.py",
    "studies/docks/canopy_score.py",
    "studies/docks/bend_score.py",
    "studies/docks/cards.py",
    "studies/docks/horizon.py",
    "studies/docks/payload.py",
    "studies/watch/moving.py",
    "studies/watch/ready.py",
    "studies/watch/follow.py",
    "studies/watch/figure.py",
    "studies/watch/sight_score.py",
    "studies/watch/orbit_score.py",
    "studies/watch/notice_score.py",
    "studies/watch/refresh.py",
    "studies/watch/web_data.py",
    "studies/echo/arrivals.py",
    "studies/echo/continuous.py",
    "studies/echo/web.py",
    "studies/moon/hinge_score.py",
    "studies/moon/yoke_score.py",
    "studies/moon/taper_score.py",
    "studies/moon/import_score.py",
    "studies/moon/tripod_score.py",
    "studies/moon/stride_score.py",
    "studies/moon/brake_score.py",
    "studies/moon/wall_score.py",
    "studies/moon/corner_score.py",
    "studies/moon/plane_score.py",
    "studies/moon/velocity_score.py",
    "studies/moon/exit_score.py",
    "studies/moon/actor_score.py",
    "studies/moon/bake_score.py",
    "studies/moon/keys_score.py",
    "studies/moon/limit_score.py",
    "studies/moon/self_score.py",
    "studies/moon/fore_score.py",
    "studies/moon/delivery_score.py",
    "studies/moon/reader_score.py",
    "studies/moon/switch_score.py",
    "studies/moon/patrol_score.py",
    "studies/moon/bell_score.py",
    "studies/moon/cone_score.py",
    "studies/moon/seam_score.py",
    "studies/moon/mesh_score.py",
    "studies/moon/closure_score.py",
    "studies/moon/turn_score.py",
    "studies/moon/polish_score.py",
    "studies/moon/framing_score.py",
    "studies/moon/pulse_score.py",
    "studies/moon/menus_score.py",
    "studies/moon/messages_score.py",
    "studies/moon/timing_score.py",
    "studies/moon/pace_score.py",
    "studies/moon/start_score.py",
)


def main():
    if sys.version_info < (3, 10):
        raise SystemExit("Use Python 3.10 or newer.")
    options = dict(cwd=ROOT, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1", "PYTHONUTF8": "1"})
    flags = ["-S"] if sys.flags.no_site else []
    run = [sys.executable, *flags, "-X", "utf8"]
    subprocess.run([*run, "-m", "unittest", "discover", "-s", "tests"], check=True, **options)
    for job in CHECKS:
        extra = ["--archive"] if job in ("studies/echo/arrivals.py", "studies/echo/continuous.py") else []
        run_job = subprocess.run([*run, job, *extra], **options, stdout=subprocess.PIPE)
        if run_job.returncode:
            sys.stdout.buffer.write(run_job.stdout)
            raise SystemExit(f"Failed: {job}")
        print("Verified", job, flush=True)
    print("Offline checks complete. See tests/browser.mjs for browser checks.")


if __name__ == "__main__":
    main()
