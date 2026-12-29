// A resolved, top-left ID image. Pitch is measured in int samples.
// Input 0 is empty, negative is blocked, positive is an item. A valid request
// token belongs to the display pose targeted by this particular input.
using System;

namespace RealismLab {
    public static class VisibleId {
        public const int Blocked = -1;
        public const int Ambiguous = -2;
        public const int Unavailable = -3;

        public static int Pick(int[] ids, int width, int height, int pitch, int x, int y,
                               int reach, int lead, long pass, long request) {
            if (ids == null || pass < 0 || pass != request ||
                width <= 0 || height <= 0 || pitch < width || (long)pitch * height > ids.Length ||
                x < 0 || y < 0 || x >= width || y >= height ||
                reach < 0 || lead < 0 || reach > 64 || lead > 64)
                return Unavailable;
            int direct = ids[y * pitch + x];
            if (direct != 0 || reach == 0) return Math.Max(Blocked, direct);

            int pad = reach + lead;
            int key = 0, a = int.MaxValue, b = int.MaxValue;
            int right = x + Math.Min(pad, width - 1 - x);
            int bottom = y + Math.Min(pad, height - 1 - y);
            for (int j = Math.Max(0, y - pad); j <= bottom; j++) {
                for (int i = Math.Max(0, x - pad); i <= right; i++) {
                    int k = Math.Max(Blocked, ids[j * pitch + i]);
                    if (k == 0) continue;
                    int d = (x - i) * (x - i) + (y - j) * (y - j);
                    if (d < a) {
                        if (key != k) b = a;
                        a = d;
                        key = k;
                    } else if (key != k && d < b) b = d;
                }
            }
            if (a > reach * reach) return 0;
            if (b == int.MaxValue) return key;
            // Require sqrt(b) > sqrt(a) + lead without floating point ties.
            long delta = b - a - lead * lead;
            return delta > 0 && delta * delta > 4L * a * lead * lead ? key : Ambiguous;
        }
    }
}
