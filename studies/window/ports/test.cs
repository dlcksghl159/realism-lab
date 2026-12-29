using System;
using System.IO;
using RealismLab;

class Check {
    static void Main() {
        int n = 0;
        foreach (string line in File.ReadLines("cases.txt")) {
            string[] fields = line.Split(' ');
            int[] ids = new int[fields.Length - 10];
            for (int i = 0; i < ids.Length; i++) ids[i] = int.Parse(fields[10 + i]);
            int answer = VisibleId.Pick(ids, int.Parse(fields[1]), int.Parse(fields[2]),
                int.Parse(fields[3]), int.Parse(fields[4]), int.Parse(fields[5]),
                int.Parse(fields[6]), int.Parse(fields[7]), long.Parse(fields[8]), long.Parse(fields[9]));
            if (answer != int.Parse(fields[0])) throw new InvalidDataException("Sample " + n);
            n++;
        }
        Console.WriteLine("C# passed " + n);
    }
}
