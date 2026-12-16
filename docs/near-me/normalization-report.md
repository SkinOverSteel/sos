# City-listing normalization report

Render-time cleanup only. The POI shards are unchanged.

Rules:
- Drop a bare integer in a listing name when it sits between tokens and the next token is a credential (`MD`, `DO`, `NP`, `DDS`, `DMD`).
- Rewrite obvious street-suffix typos: `Blve`→`Blvd`, `Steet`→`Street`, `Highwy`→`Highway`, `Avenu`→`Avenue`, `Pkw`→`Pkwy`.

Total distinct changes: **22**. Houston rows: **2**.

## Houston

| Field | Kind | Before | After | Reason |
|---|---|---|---|---|
| address | trt | `1515 HOLCOMBE BLVE` | `1515 HOLCOMBE BLVD` | Blve → Blvd |
| name | trt | `RINAL PATEL 30 MD PA` | `RINAL PATEL MD PA` | dropped stray token "30" before MD |

## Every city-page change

| State | City | Kind | Field | Before | After | Reason |
|---|---|---|---|---|---|---|
| AK | Homer | glp1 | address | `4201 BARTLETT STEET STE 202` | `4201 BARTLETT STREET STE 202` | Steet → Street |
| CA | Berkeley | glp1 | address | `3000 COLBY STEET STE 201` | `3000 COLBY STREET STE 201` | Steet → Street |
| CA | Indio | glp1 | address | `46883 MONROE STEET STE 100` | `46883 MONROE STREET STE 100` | Steet → Street |
| CA | Los Angeles | glp1 | address | `6222 WHILSHIRE BLVE SUITE 303` | `6222 WHILSHIRE BLVD SUITE 303` | Blve → Blvd |
| CT | West Haven | glp1 | address | `98 ELM STEET` | `98 ELM STREET` | Steet → Street |
| FL | Melbourne | glp1 | address | `2551 W EAU GALLIE BLVE STE 101` | `2551 W EAU GALLIE BLVD STE 101` | Blve → Blvd |
| GA | Homer | glp1 | address | `1244 HISTORIC HOMER PKW` | `1244 HISTORIC HOMER PKWY` | Pkw → Pkwy |
| ID | Nampa | glp1 | address | `16111 N BRINSON STEET STE 110` | `16111 N BRINSON STREET STE 110` | Steet → Street |
| KS | Atwood | glp1 | address | `707 GRANT STEET` | `707 GRANT STREET` | Steet → Street |
| MI | Mount Clemens | glp1 | address | `133 S MAIN STEET` | `133 S MAIN STREET` | Steet → Street |
| NC | Pinehurst | glp1 | address | `293 OLMSTEAD BLVE` | `293 OLMSTEAD BLVD` | Blve → Blvd |
| NY | New Hartford | glp1 | address | `1 MILL STEET` | `1 MILL STREET` | Steet → Street |
| PA | Coopersburg | glp1 | address | `101 S MAIN STEET STE 101` | `101 S MAIN STREET STE 101` | Steet → Street |
| PA | Honesdale | glp1 | address | `601 PARK STEET` | `601 PARK STREET` | Steet → Street |
| TN | Jackson | glp1 | address | `2863 HIGHWY 45 BYP` | `2863 HIGHWAY 45 BYP` | Highwy → Highway |
| TX | Big Spring | glp1 | address | `910 S MAIN STEET` | `910 S MAIN STREET` | Steet → Street |
| TX | Corpus Christi | glp1 | address | `3533 S ALAMEDA STEET` | `3533 S ALAMEDA STREET` | Steet → Street |
| TX | Gainesville | glp1 | address | `836 E CALIFORNIA STEET` | `836 E CALIFORNIA STREET` | Steet → Street |
| TX | Houston | trt | address | `1515 HOLCOMBE BLVE` | `1515 HOLCOMBE BLVD` | Blve → Blvd |
| TX | Houston | trt | name | `RINAL PATEL 30 MD PA` | `RINAL PATEL MD PA` | dropped stray token "30" before MD |
| TX | Spring | glp1 | address | `4185 TECHNOLOGY FOREST BLVE STE 210` | `4185 TECHNOLOGY FOREST BLVD STE 210` | Blve → Blvd |
| WA | Tacoma | trt | address | `MADIGAN ARMY MEDICAL CENTER 9040 JACKSON AVENU` | `MADIGAN ARMY MEDICAL CENTER 9040 JACKSON AVENUE` | Avenu → Avenue |
