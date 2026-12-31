# Borderline

Twenty geography games in one static page. No server, no database.

## Web Link
[Game](https://borderline.quest)

## Rebuild
`cd src && python3 build.py`

Map data: `python3 borders.py <data dir>` then `node build_data.js <data dir>`.
The data dir holds `node_modules` (world-countries, world-atlas, all-the-cities, topojson-client, topojson-server, topojson-simplify, flag-icons), `pop.csv`,
and `ind.geojson` / `disp.geojson` (ne_10m_admin_0_countries_ind and ne_10m_admin_0_disputed_areas from nvkelso/natural-earth-vector).
Icons and preview picture: `python3 assets.py`. Test: `python3 test.py <folder for screenshots>`.

## Data credits
World Bank (CC BY 4.0) via datasets/population; world-countries by mledoze (ODbL 1.0); GeoNames (CC BY 4.0) via all-the-cities;
Natural Earth (public domain); flag-icons (MIT); Lilita One and Nunito fonts (SIL OFL).
