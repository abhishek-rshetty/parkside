# Parkside

Parkside is a local, isometric amusement park game built with React, TypeScript, Vite and Canvas 2D. It builds on the original Browser Tycoon simulation. No account or external service is needed to play.

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Keep the same host and port to resume the same browser save.

- Run `npm test` for simulation, migration, route, placement and camera checks.
- Run `npm run build` to type-check and generate the production bundle in `dist/`.
- Run `npm run preview` to serve the built game.

## Play

The first visit opens a working park in Indore. The menu lets you choose Goa or Indore, a starter park or empty land, and a timed challenge or free play. Starting a new park replaces the current park and keeps personal bests.

- **Build** from the bottom toolbar, then select a tile. Rides need a clear footprint, cash, and enough ride permits. Building charges cash immediately. Decorative woodland clears automatically.
- **Connect** an edge of each attraction to the gate. Click or drag with Paths. Cross existing paths for free. Red markers indicate idle rides and shops.
- **Inspect** a ride to see forecast riders and upkeep, upgrade it, close it, or sell it. Undo reverses up to 20 changes until the shift closes.
- **Manage** admission, borrowing, permits and campaigns billed by shift. Review seasonal demand under Marketing. Select the date to view statements or finish the month.
- **Navigate** by dragging the map, scrolling to zoom, or using the camera buttons. Arrow keys pan, + and − zoom, Home recentres, Space pauses or resumes, and Esc or right-click cancels a tool.
- **Time** advances one game day every 2.5 seconds at normal speed. Panels pause time. Each month has 30 days. Each six-day shift settles independently. Decisions at shift close affect that shift and leave earlier earnings intact. The guest count and rating are forecasts. Walking guests illustrate that demand.
- **Save** automatically in the current browser. The last 120 statements are kept. Older dashboard saves open in free play, with any pending orders settled once and the rides positioned on the map.

## Small parks and live events

Choose **Game menu → Play Pocket Park** to open a separate save with a carousel and a burger bar. Run up to two rides. Three, four or five successful requests in a month earn bronze, silver or gold. Switch back through the same menu.

The main park and Pocket Park both get five visitor groups per month. Click the **Live event** card to pause, check the request and prepare for the next group.

- Choose Gentle, Regular or Turbo for each ride. The setting stays until you change it. Wear over 75% reduces appeal. At 100% the park pays for an automatic repair.
- Send one crew to host guests, dispatch riders or service a ride. Move them as needed before the shift closes. One assignment takes effect per shift.
- Optional tour buses increase demand by 35%. Keep all waits at 18 minutes or less with guests in the park for a ₹3,500 fee. Otherwise the park pays ₹8,500.
- Return striped balloons on the map for ₹500 each at shift close. Return three for a fan point. Meeting a request earns another point and raises the next bonus. Spend three points on a parade, workshop or temporary market.
- **Finish shift** settles the current group immediately. Letting time run or skipping the month resolves the same shifts. You can ignore requests and continue to operate the park.

The numbered changes, verification and design references are in [ITERATIONS.md](ITERATIONS.md). The earlier specifications describe the dashboard version.
