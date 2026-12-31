# Star Explorer

**https://star-explorer.org**

A fun way for kids to learn the stars. Sister site of [Flag Explorer](https://flag-explorer.org/).

- **Learn**: flip cards for all 88 constellations and 24 bright stars, in short lessons with quick checks
- **Quiz**: name the shape, find the shape, brightest star, true or false
- **Games**: Connect the Stars, Star Match, Speed Round, Star Dash
- **Tonight's Sky**: which constellations are up, and where to look, for a place, date and time
- **Challenges**: five daily questions, streaks and 15 badges
- **Leaderboard**: worldwide, and on this device

Progress is saved in the browser and there are no accounts. If a player turns on sharing, their nickname and best score per game go to a Neon Postgres database (`DATABASE_URL`).

## Run it

```bash
npm install
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` when the site has its own domain.

## Where things are

- `data/constellations.ts`, `data/stars.ts`, `data/collections.ts`: names, facts and lessons. Edit these to change the content.
- `data/figures.json`, `data/sky-map.json`: generated. Run `npm run data` after changing the content; it also checks every "brightest star" against the catalogue.
- `components/`: screens and games. `lib/`: quiz logic, saved progress and sky calculations.

## Credits

Star positions and constellation lines come from [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn (BSD 3-Clause). See `THIRD_PARTY_LICENSES.txt`.
