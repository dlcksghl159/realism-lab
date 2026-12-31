"""Check the locked data, two independent audits, the reports and final call."""
from hashlib import sha256

from sample import SITES, filename
from score import audit, read_table, runs, verify

DATA = {
    "51001": "e685699dd2ae48ddf3ef4e5ef6741622269581a873ddd7e88acfe1da1676ca4c",
    "42059": "90603b6bd09eef3ddaeb220d14e5b7a52e284b493f570314a924d969e451b691",
}


def check():
    results = {}
    for site in SITES:
        selection = filename(site, "extract").read_text(encoding="ascii")
        assert sha256(selection.encode()).hexdigest() == DATA[site]
        results[site] = verify(site)
        summary = {(int(r["cap"]), r["method"]): r for r in read_table(site, "summary")}
        first, second = summary[14, "Thin"], summary[21, "Thin"]
        hawaii = site == "51001"
        assert int(first["H_pass"]) == int(first["known"]) == (366 if hawaii else 183)
        assert int(first["both"]) == (61 if hawaii else 24)
        assert int(second["both"]) == (360 if hawaii else 162)
        assert int(summary[21, "Reverse"]["both"]) == (358 if hawaii else 160)
        assert int(second["opposite"]) == 0
        assert int(second["lost_days"]) == (298 if hawaii else 156)
        assert float(second["ac50"]) > float(summary[21, "Height"]["ac50"])
        if not hawaii:
            assert second["worst_date"] == "2024-05-11"
            assert int(second["L_upper"]) == 345
            observations = runs(site, audit(site)[0])[21, "Thin"].values()
            assert sum(item["sampled"] <= .1 for item in observations) == 164
    assert results == {"51001": {14: False, 21: True}, "42059": {14: False, 21: False}}
    print("Neither component budget clears both stations.")


if __name__ == "__main__":
    check()
