# Readouts minus controls

One reading per [item](items.tsv). R checks a report, A an action, S a scene or sound, X another question or too little detail. Hits and repairs overlap all four categories. A flag records an alternative reading. [Method](plan.md) · [Sources](reading.md)

| Release | Items | R | A | S | X | Hits | Repairs | Flags |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [B12](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.12) | 9 | 3 | 5 | 0 | 1 | 1 | 2 | 4 |
| [B13](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.13) | 14 | 1 | 2 | 0 | 11 | 0 | 4 | 4 |
| [B14](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14) | 31 | 11 | 7 | 1 | 12 | 6 | 7 | 5 |
| [B14p](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14.1) | 2 | 0 | 0 | 0 | 2 | 0 | 2 | 0 |
| [P23](https://github.com/pioneerspacesim/pioneer/releases/tag/20230203) | 80 | 14 | 15 | 11 | 40 | 15 | 41 | 19 |
| [P24f](https://github.com/pioneerspacesim/pioneer/releases/tag/20240203) | 71 | 9 | 11 | 9 | 42 | 17 | 40 | 10 |
| [P24m](https://github.com/pioneerspacesim/pioneer/releases/tag/20240314) | 34 | 2 | 1 | 3 | 28 | 3 | 22 | 5 |
| [P24j](https://github.com/pioneerspacesim/pioneer/releases/tag/20240710) | 26 | 4 | 1 | 5 | 16 | 4 | 18 | 4 |

Margins below are **percentage points of all items** using two weightings. A positive margin favors R. Each interval gives the extremes available by changing flagged calls. These are sensitivity checks on the readings, with no sampling model.

## 2024

| Read | Kept | R | A | S | X | Pooled | Equal projects and releases |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All | 164 | 26 | 20 | 18 | 100 | +3.66 (−1.83 to +14.02) | +5.17 (+1.31 to +15.04) |
| Topic hits | 30 | 5 | 6 | 4 | 15 | −0.61 (−2.44 to +1.22) | −0.57 (−1.27 to +1.28) |
| Repairs | 89 | 7 | 6 | 11 | 65 | +0.61 (−2.44 to +6.71) | +1.47 (−1.45 to +6.84) |

Count each category at most once per unit. A unit can contribute to several columns.

| Unit | Units | R | A | S | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| Shared reference or singleton | 157 | 26 | 20 | 18 | 95 |
| Release | 5 | 4 | 4 | 4 | 5 |

Choose one release from each project. Average their two all-item margins.

| 2D | 3D | Margin in points |
| --- | --- | ---: |
| B14 | P24f | +5.04 |
| B14 | P24m | +7.92 |
| B14 | P24j | +12.22 |
| B14p | P24f | −1.41 |
| B14p | P24m | +1.47 |
| B14p | P24j | +5.77 |

## 2023

| Read | Kept | R | A | S | X | Pooled | Equal projects and releases |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All | 103 | 18 | 22 | 11 | 52 | −3.88 (−16.50 to +9.71) | −7.97 (−18.41 to +13.87) |
| Topic hits | 16 | 4 | 8 | 1 | 3 | −3.88 (−7.77 to 0.00) | −4.65 (−7.15 to +2.15) |
| Repairs | 47 | 8 | 5 | 6 | 28 | +2.91 (−3.88 to +9.71) | +0.71 (−3.66 to +8.40) |

Count each category at most once per unit. A unit can contribute to several columns.

| Unit | Units | R | A | S | X |
| --- | ---: | ---: | ---: | ---: | ---: |
| Shared reference or singleton | 76 | 17 | 16 | 10 | 42 |
| Release | 3 | 3 | 3 | 1 | 3 |

Choose one release from each project. Average their two all-item margins.

| 2D | 3D | Margin in points |
| --- | --- | ---: |
| B12 | P23 | −11.74 |
| B13 | P23 | −4.20 |

## Same reading budget

Exploratory check added after seeing the topic counts. Give every subset with the same number of items per release as the topic hits equal weight. Compare R and A counts in the pooled list. At least as many means R plus A reaches the topic list's total.

| Year | Lists | Topic R + A | Mean R + A | At least as many | R leads | Tie | A leads |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2024 | 682,265,197,872,267,978,401,360,928,000 | 11 | 9.31 | 28.56% | 55.10% | 13.90% | 31.00% |
| 2023 | 59,722,828,350,665,040 | 12 | 6.33 | 0.13% | 34.54% | 16.78% | 48.67% |
