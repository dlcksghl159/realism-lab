# Matched schedules and transcript groups

[Design](plan.md) · [Interpretation](README.md)

## Which reply got through?

Each row uses 10,368 schedules and 165,888 probes. Of those schedules, 1,296 revisit the same address with a changed value.

| Rule | Current pair by probe | Wrong pair | Of which, former value | Replay by request | Replay by words |
| --- | ---: | ---: | ---: | ---: | ---: |
| Arrival | 86,400 | 6,720 | 960 | 6,912 | 10,368 |
| Object | 99,360 | 960 | 960 | 6,912 | 10,368 |
| Visit | 103,680 | 0 | 0 | 6,912 | 10,368 |
| Same words | 114,048 | 0 | 0 | 0 | 0 |
| Request | 114,048 | 0 | 0 | 10,368 | 10,368 |

Only the first count is per probe. The rest are counts of schedules. A correct pair can finish before a wrong one displaces it. Replay by words credits any full matching delivery starting at or after the replay request.

### Move one duplicate

With an immediate current reply and no earlier visit returning, move its duplicate to each integer from 1 through 32.

| Rule | Duplicate times that prevent the requested replay from finishing |
| --- | --- |
| Arrival | 21 through 26 |
| Object | 21 through 26 |
| Visit | 21 through 26 |
| Same words | 1 through 32 |
| Request | None |

## Which labels can be told apart?

Count each possible label at each response time and probe. Each row reports unique identifications. The column word takes 3 units here.

| Objects at each address | Transcript | Layout after the address | Probes | Object | Object and value |
| --- | --- | --- | ---: | ---: | ---: |
| Gauge | Intact | Letter, role then value | 384 | 312 | 192 |
| Gauge | Intact | Letter, value then role | 384 | 312 | 264 |
| Gauge | Intact | Word, role then value | 384 | 264 | 144 |
| Gauge | Intact | Word, value then role | 384 | 264 | 216 |
| Gauge | Letters merged | Letter, role then value | 384 | 0 | 0 |
| Gauge | Letters merged | Letter, value then role | 384 | 0 | 0 |
| Gauge | Letters merged | Word, role then value | 384 | 264 | 144 |
| Gauge | Letters merged | Word, value then role | 384 | 264 | 216 |
| Gauge | Rows merged | Letter, role then value | 384 | 0 | 0 |
| Gauge | Rows merged | Letter, value then role | 384 | 0 | 0 |
| Gauge | Rows merged | Word, role then value | 384 | 0 | 0 |
| Gauge | Rows merged | Word, value then role | 384 | 0 | 0 |
| Gauge and valve | Intact | Letter, role then value | 768 | 480 | 384 |
| Gauge and valve | Intact | Letter, value then role | 768 | 384 | 384 |
| Gauge and valve | Intact | Word, role then value | 768 | 384 | 288 |
| Gauge and valve | Intact | Word, value then role | 768 | 288 | 288 |

### Give the column word more time

One gauge at each address, value before role. Merging short letters leaves the words unchanged. Counts out of 384.

| Word duration | Object | Object and value |
| ---: | ---: | ---: |
| 1 | 312 | 264 |
| 2 | 288 | 240 |
| 3 | 264 | 216 |
| 4 | 240 | 192 |
| 5 | 216 | 168 |
