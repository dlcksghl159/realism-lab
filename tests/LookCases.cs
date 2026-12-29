using RealismLab;
using System;
using System.Globalization;
using System.IO;

class LookCases
{
    static void Reject(Action f)
    {
        try { f(); }
        catch (ArgumentOutOfRangeException) { return; }
        throw new InvalidOperationException("Accepted a bad reading");
    }

    public static void Main()
    {
        var a = new Look(5);
        Reject(() => a.Scale(40, 0));
        Reject(() => a.Rate(40, 0, Double.NaN));
        Reject(() => a.Pause(4));
        Reject(() => a.Drag(40, Double.PositiveInfinity, 0));
        Reject(() => Look.Radial(1, -2, 0.1, 0.9));
        Reject(() => Look.Radial(0, 0, 0.2, 0.2));
        Reject(() => Look.Span(180, 0.25));
        Reject(() => Look.Gain(100, 20, 5));
        a.At(6);
        using (var writer = new BinaryWriter(File.Create("cs.bin")))
        {
            foreach (string line in File.ReadLines("cases.txt"))
            {
                string[] row = line.Split(' ');
                double[] v = new double[row.Length];
                for (int j = 1; j < v.Length; j++)
                    v[j] = Double.Parse(row[j], CultureInfo.InvariantCulture);
                Look.Pair p;
                switch (row[0])
                {
                    case "stick":
                        p = Look.Radial(v[1], v[2], v[3], v[4], v[5]);
                        break;
                    case "lens":
                        double wide = Look.Span(v[1], v[2] / v[3]);
                        double active = Look.Span(wide, 1 / v[4]);
                        p = new Look.Pair(active, Look.Gain(wide, active, v[5]));
                        break;
                    case "reset":
                        a = new Look(v[1], v[2], v[3], v[4], v[5]);
                        p = a.At(v[1]);
                        break;
                    case "scale": p = a.Scale(v[1], v[2], v[3]); break;
                    case "drag": p = a.Drag(v[1], v[2], v[3]); break;
                    case "rate": p = a.Rate(v[1], v[2], v[3]); break;
                    case "pause": p = a.Pause(v[1]); break;
                    case "resume": p = a.Pause(v[1], false); break;
                    case "at": p = a.At(v[1]); break;
                    default: throw new ArgumentException("Unknown input");
                }
                writer.Write(p.X);
                writer.Write(p.Y);
            }
        }
    }
}
