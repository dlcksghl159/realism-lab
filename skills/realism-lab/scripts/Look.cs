// No engine dependencies. Use one monotonic millisecond clock. +X right, +Y down.
// Supply degrees for displacement and degrees per second for held inputs.
using System;

namespace RealismLab
{
    public sealed class Look
    {
        public struct Pair
        {
            public readonly double X, Y;
            public Pair(double x, double y)
            {
                Demand(Finite(x) && Finite(y));
                X = x;
                Y = y;
            }
        }

        const double Rad = Math.PI / 180.0;
        static void Demand(bool valid)
        {
            if (!valid) throw new ArgumentOutOfRangeException("Invalid look input");
        }

        static bool Finite(double x)
        {
            return !double.IsNaN(x) && !double.IsInfinity(x);
        }

        // Apply once to normalized components before converting to a turn rate.
        public static Pair Radial(double x, double y, double inner, double outer,
                                  double exponent = 1)
        {
            Demand(Math.Abs(x) <= 1 && Math.Abs(y) <= 1 &&
                   inner >= 0 && inner < outer && outer <= 1 &&
                   Finite(exponent) && exponent > 0);
            double r = Math.Sqrt(x*x + y*y);
            if (r <= inner) return new Pair();
            double m = Math.Pow(Math.Min(1, (r-inner)/(outer-inner)), exponent);
            return new Pair((x/r)*m, (y/r)*m);
        }

        static double Slope(double fov)
        {
            Demand(fov > 0 && fov < 180);
            return Math.Tan(fov * Rad / 2);
        }

        public static double Span(double fov, double ratio)
        {
            Demand(Finite(ratio) && ratio > 0);
            double degrees = 2 * Math.Atan(Slope(fov) * ratio) / Rad;
            Demand(degrees > 0 && degrees < 180);
            return degrees;
        }

        // at = null keeps angles. Zero matches center. One matches the edge.
        public static double Gain(double baseFov, double activeFov, double? at = null)
        {
            double a = Slope(baseFov), b = Slope(activeFov);
            if (!at.HasValue) return 1;
            double d = at.Value;
            Demand(0 <= d && d <= 1);
            double k = d == 0 ? b / a : Math.Atan(d*b) / Math.Atan(d*a);
            Demand(k > 0 && Finite(k));
            return k;
        }

        readonly double low, high;
        double last;
        Pair pose, rate;
        Pair scale = new Pair(1, 1);
        bool paused;

        public Look(double t = 0, double yaw = 0, double pitch = 0,
                    double low = -89, double high = 89)
        {
            Demand(Finite(t) && t >= 0 && -90 <= low && low <= pitch &&
                   pitch <= high && high <= 90);
            last = t;
            this.low = low;
            this.high = high;
            pose = new Pair(yaw, pitch);
        }

        Pair Limit(double x, double y)
        {
            Demand(Finite(y));
            return new Pair(x, Math.Max(low, Math.Min(high, y)));
        }

        // Sample without changing the next event boundary. No yaw wrapping.
        public Pair At(double t)
        {
            Demand(Finite(t) && t >= last);
            double dt = (t-last) / 1000;
            return Limit(pose.X + rate.X * dt * scale.X, pose.Y + rate.Y * dt * scale.Y);
        }

        Pair Commit(double t, double x = 0, double y = 0)
        {
            Pair p = At(t);
            pose = Limit(p.X + x * scale.X, p.Y + y * scale.Y);
            last = t;
            return pose;
        }

        public Pair Rate(double t, double x, double y)
        {
            Pair v = new Pair(x, y);
            Commit(t);
            if (!paused) rate = v;
            return pose;
        }

        public Pair Drag(double t, double x, double y)
        {
            Demand(Finite(x) && Finite(y));
            return paused ? Commit(t) : Commit(t, x, y);
        }

        public Pair Scale(double t, double x, double? y = null)
        {
            Pair v = new Pair(x, y ?? x);
            Demand(v.X > 0 && v.Y > 0);
            Commit(t);
            scale = v;
            return pose;
        }

        public Pair Pause(double t, bool on = true)
        {
            Commit(t);
            paused = on;
            if (on) rate = new Pair();
            return pose;
        }
    }
}
