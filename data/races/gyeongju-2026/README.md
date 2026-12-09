# Gyeongju International Marathon 2026: full marathon course data

Race day was **Sat 2026-10-17, 08:00**. The **2027 date had not been announced** as of 2026-12-10. Data compiled 2026-12-10.

## What we found
- **Start / finish.** Start on the road north of Gyeongju Civic Stadium (Hwangseonggongwon-ro 30). Finish beside the stadium. Both are shown on the official traffic map.
- **Cut-off: 5:00.** The official traffic plan reopens the finish area at 13:35. Section closure times are in `notes`.
- **Water.** The official traffic-control map (posted 2026-10-13) shows a water icon every 2.5 km from 5 to 40 km. These 15 points are the only aid POIs. Toilets and ambulances are also marked at several points but were not added. Drink and food items are not published.
- **Separate race.** The Gyeongju Cherry Blossom Marathon (April, Bomun) is a separate event with no full marathon.
- **Label.** World Athletics Elite Label in 2025 and 2026.
- **Live tracking.** Results link to smartchip.co.kr, which was not accessed (its robots.txt forbids it). `live` is `null`.

## How `course.gpx` was produced (type: approximated-from-official-map)
1. **Route order** from the official [course map](https://www.gyeongjumarathon.com/course) (full and half maps at high resolution) and the [traffic page](https://www.gyeongjumarathon.com/traffic). The maps are not copied here.
   - Out: Civic Stadium north → Hwangseong underpass junction → Gyeongju Bridge → Wonhwa-ro south, past Seondeok junction → Bidangil entrance → footpath south of Cheomseongdae → Gyerim-ro (east of Daereungwon) → Taejong-ro → Naenam → Seorabeol.
   - **U-turn 1** just north of the Seonggeon community centre junction (table row 7.68 km).
   - Geumseong-ro south → around Oreung → Poseok-ro north → Cheomseong-ro → Gyochon-gil → Gyochon Bridge → Iljeong-ro south of Namcheon → National Museum junction → north and west to Seondeok junction → Wonhwa-ro north.
   - Right just **before** Gyeongju Bridge → Alcheonnam-ro (south bank) → Alcheon Bridge → Alcheonbuk-ro → **U-turn 2** just before Bomun Bridge (table row 23.5 km, printed as "35.5km" between 23 and 24).
   - Back the same way → Gyeongju Bridge → Hwangseong underpass → Geumjang Bridge junction → riverside road north → Sindang interchange → Cheonbuk-ro → **U-turn 3** at the vehicle registration office bus stop (35.8 km).
   - Back to Geumjang Bridge junction → Gyerim Middle School junction → finish next to the start gantry.
2. **Routing.**
   - Shortest paths on OSM roads between the waypoints in `waypoints.json`, built with `scripts/approx-route.mjs`.
   - `links` entries: the Alcheonbuk-ro underpass gap (58 m), the Cheomseongdae footpath (OSM way 42437238, 872 m), the ramp between Alcheonnam-ro and Gyeongju Bridge, and the connector between the Geumseong-ro carriageways at Oreung.
   - Trimmed to the shortest line within 10 m of the centreline, then resampled every 25 m.
3. **Elevation.** Mean of SRTM30m and ASTER30m, rolling 30th percentile ±250 m, then Gaussian σ 200 m. No official profile exists.

**Measured length:** 42.13 km (−0.1%). The site scales km to 42.195.

**U-turns on the track** compared with the official table:
- Seonggeon: 7.69 km (official 7.68).
- Bomun Bridge: 23.56 km (23.5).
- Sindang: 35.86 km (35.8).

## What is approximate or doubtful
- **Placement choices.** U-turn 3 and the finish were placed from the official map drawing (no coordinates are published), so each can be off by about 100 m.
- **Bubbles on the map** (12.5, 15, 17.5 km and so on) are drawn loosely and differ from the track by up to about 0.3 km. The table distances were preferred.
- **2027 course.** It may change; check it when the 2027 map is published.
- **Elevation** comes from DEM data, not an official profile. The Bomun climb (about 36 m over 20–23.5 km) is the main feature.

## Entry
- General entry opened 2026-05-26 19:00 on Dongma Club ([official overview](https://www.gyeongjumarathon.com/38)); Dong-A Marathon members had priority entry ([official entry page](https://www.gyeongjumarathon.com/50)).
- First come, first served: the Dongma Club [FAQ](https://dongma.club/faq/list.html) says course changes are not possible because entry closes first come, first served. The Gyeongju page itself does not print the word.
- Third-party sites disagree on when it closed (same day, or 28 May), so the page gives no closing date.

## Sources
- [Official home](https://www.gyeongjumarathon.com/home)
- [Course map](https://www.gyeongjumarathon.com/course)
- [Traffic control map and table](https://www.gyeongjumarathon.com/traffic)
- News:
  - [kbmaeil 2026-09-27](https://www.kbmaeil.com/article/20260927500126)
  - [kbmaeil 2026-10-18](https://kbmaeil.com/article/20261018500157)
  - [Herald 2026](https://mbiz.heraldcorp.com/article/10885535)
  - [Cherry Blossom Marathon report](https://v.daum.net/v/7uJkJfyOcL)
- Data:
  - Road geometry © OpenStreetMap contributors (ODbL).
  - Elevation from Open Topo Data (SRTM30m, ASTER30m).
