# Daegu Marathon 2027: full marathon course data

Race day is **Sun 2027-02-28, 08:00** (confirmed on the official site). Data compiled 2026-12-10.

## What we found
- **New course for 2027.** Until 2026 the race started at Daegu Stadium. From 2027 it starts and finishes downtown on Gukchaebosang-ro, and the start moved from 09:00 to 08:00 ([kbmaeil 2026-09-20](https://www.kbmaeil.com/article/20260920500342)). Daegu city says parts of the course may change after measurement.
- **Start / finish.**
  - Start: Gukchaebosang-ro in front of the City Hall Dongin building.
  - Finish: Gukchaebosang-ro just east of Jungang junction, about 550 m west of the start.
  - The official road-reopening table lists the start point at 08:10.
- **Cut-off: 6:00** ([rules](https://daegumarathon.daegu.go.kr/kor/index.do?menu_id=00001809)). Road reopening per 5 km is in `notes` only, with no `cutoff` POIs.
- **Aid stations: not published.** No water, medical or toilet POIs were added.
- **Label.** World Athletics Gold Label, four years running to 2026. The 2027 label is not confirmed.
- **Live tracking.** The timing provider is unknown, so `live` is `null`.

## How `course.gpx` was produced (type: approximated-from-official-map)
1. **Route order.**
   - Taken from the official course map on the [course page](https://daegumarathon.daegu.go.kr/kor/index.do?menu_id=00001802). The map is not copied here.
   - The map shows 5 km markers but no per-intersection km.
   - Order: Dongin → Cheonggu → Suseong → Dalgubeol-daero west via Bongsan and Banwoldang → **U-turn at Gamsam** → back to Bongsan → Bongmyeong → Nonghyup → Sangdong → Dusan → Beomeo → Manchon → Yeonho → **U-turn at Sinmae** → back via Yeonho, Manchon, Beomeo and Suseong → Banwoldang → Jungang → finish.
2. **Routing.**
   - Shortest paths on OpenStreetMap trunk/primary/secondary/tertiary roads between the waypoints in `waypoints.json`, built with `scripts/approx-route.mjs`.
   - Trimmed to the shortest line within 10 m of the centreline, then resampled every 25 m.
3. **Elevation.** Mean of Open Topo Data SRTM30m and ASTER30m, rolling 30th percentile ±250 m, then Gaussian σ 200 m. No numeric official profile could be read.

**Measured length:** 42.14 km (−0.1%). Turnarounds at 8.95 km and 30.8 km.

**Marker check** against the official map:
- 5 km just west of Banwoldang (track: Banwoldang 4.72): matches.
- 15 km between Bongsan and Bongmyeong (13.75–15.55): matches.
- 20 km just before Dusan (19.99): matches.
- 25 km between Beomeo and Manchon (23.2–25.0): matches.
- 30 km just before the Sinmae U-turn (30.8): matches.
- 40 km west of Beomeo (Suseong 39.1): matches.

## What is approximate or doubtful
- **10 km marker.** A summary of the map said the 10 km marker sits "just before the Gamsam U-turn". That cannot fit the other markers: it would push the U-turn about 1 km further west and break 20 and 30 km. The track follows the other markers.
- **Exact U-turn points.** Neither turnaround is on OSM; the Gamsam U-turn is near the Gamsam junction bus stop.
- **Elevation.** City DEM elevation is noisy. The climbs near 26, 28 and 35 km look plausible (a secondary source mentions Bangogae and Damti hills) but are not official.
- **Replace when available.** Swap in an official GPX or per-intersection km table when either is published.

## Sources
- [Official site](https://daegumarathon.daegu.go.kr/)
- [Overview](https://daegumarathon.daegu.go.kr/kor/index.do?menu_id=00001805)
- [Course](https://daegumarathon.daegu.go.kr/kor/index.do?menu_id=00001802)
- [Rules](https://daegumarathon.daegu.go.kr/kor/index.do?menu_id=00001809)
- News:
  - [kbmaeil 2026-09-20](https://www.kbmaeil.com/article/20260920500342)
  - [kbmaeil 2026-07-23](https://kbmaeil.com/article/20260723500128)
  - [newsis 2026-02-22](https://mobile.newsis.com/view/NISX20260222_0003521403)
- Data:
  - Road geometry © OpenStreetMap contributors (ODbL).
  - Elevation from Open Topo Data (SRTM30m, ASTER30m).
