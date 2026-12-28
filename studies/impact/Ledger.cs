using System;
using System.Collections.Generic;
using System.IO;
using Ledger = RealismLab.StrikeLedger;

public static class Reader
{
    private static void Check(bool ok)
    {
        if (!ok) throw new InvalidDataException();
    }

    private static void Basics()
    {
        var l = new Ledger();
        var result = new List<Ledger.Event>();
        const int hi = Int32.MaxValue;
        var spans = new List<Ledger.Span> {
            new Ledger.Span(Ledger.Kind.Body, hi, hi, 0, hi, 3, hi),
            new Ledger.Span(Ledger.Kind.Body, 2, 0, 6, 4, 0, 10)
        };
        Check(!l.Step(2, 5, spans, result) && result.Count == 0);
        spans.RemoveAt(1);
        Check(l.Step(0, 4, spans, result) && result.Count == 1 && result[0].At == 3);
        Check(!l.Step(3, 5, spans, result) && result.Count == 1);
        Check(l.Step(4, 5, spans, result) && result.Count == 0);
        spans.Add(new Ledger.Span(Ledger.Kind.Wall, hi, 0, 5, 7, 0, hi));
        Check(l.Step(5, hi, spans, result) && result.Count == 1 && l.Stopped);
        Check(!l.Step(hi, hi, spans, result));
        var fresh = new Ledger();
        Check(fresh.Step(0, hi, spans, result) && result.Count == 2 && fresh.Stopped);
    }

    static int[] Values(string row)
    {
        return Array.ConvertAll(row.Split(' '), Int32.Parse);
    }

    public static void Main(string[] args)
    {
        Basics();
        using (var input = new StreamReader(args[0]))
        using (var output = new StreamWriter(args[1]))
        {
            var schedule = Values(input.ReadLine());
            string row;
            while ((row = input.ReadLine()) != null)
            {
                var a = Values(row);
                int stop = Math.Min(a[1], a[2]);
                var list = new List<Ledger.Span>();
                for (int k = 4; k < a.Length; k += 7)
                    list.Add(new Ledger.Span((Ledger.Kind)a[k], a[k+1], a[k+2],
                              a[k+3], a[k+4], a[k+5], a[k+6]));
                Check(list.Count == a[3]);
                for (int i = 1; i < schedule.Length; i += 2)
                for (int order = 0; order < 2; ++order)
                {
                    list.Reverse();
                    int period = schedule[i], phase = schedule[i+1], t = a[0];
                    var ledger = new Ledger();
                    var result = new List<Ledger.Event>();
                    for (int edge = phase == 0 ? period : phase; t < stop && !ledger.Stopped; edge += period)
                    {
                        if (edge <= t) continue;
                        int next = Math.Min(stop, edge);
                        Check(ledger.Step(t, next, list, result));
                        foreach (var e in result)
                            output.Write("{0} {1} {2} {3} ", e.At, (int)e.Type, e.Actor, e.Part);
                        t = next;
                    }
                    output.WriteLine("-1");
                }
            }
        }
    }
}
