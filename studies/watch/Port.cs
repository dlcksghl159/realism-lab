using System;
using System.IO;
using RealismLab;

class Port
{
    static void Main(string[] args)
    {
        TrackXZ track = null;
        using (var output = new StreamWriter(args[1]))
        {
            foreach (string line in File.ReadLines(args[0]))
            {
                int[] row = Array.ConvertAll(line.Split(' '), int.Parse);
                if (row[0] > 0) track = new TrackXZ(row[0], row[1]);
                var cues = new TrackXZ.Observation[row[4]];
                for (int i = 0; i < cues.Length; ++i)
                {
                    int j = 5 + 6 * i;
                    cues[i] = new TrackXZ.Observation {
                        Round = row[j], At = row[j+1], Id = row[j+2],
                        Sight = row[j+3] == 1, X = row[j+4], Z = row[j+5]
                    };
                }
                var result = track.Step(row[2], row[3], cues);
                var c = result.Source.GetValueOrDefault();
                output.WriteLine("{0} {1} {2} {3} {4} {5} {6}",
                    (int)result.State, c.Round, c.At, c.Id, c.Sight ? 1 : 0, c.X, c.Z);
            }
        }
    }
}
