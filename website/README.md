# ArmTravel web frontend

ArmTravel is a React and Vite frontend for discovering Armenian destinations and planning trips. The website connects to the Spring Boot API in the repository root.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```sh
# In the repository root, start Spring Boot first (with MySQL configured).
.\mvnw.cmd spring-boot:run

# In website, install dependencies once, then start Vite.
npm install
npm run dev
```

Vite prints the local URL after startup. Other useful commands:

```sh
npm run build
npm run lint
npm test
```

Vite proxies `/api` requests to `http://localhost:8080`. Set `VITE_PROXY_TARGET`
to change the backend origin, or set `VITE_API_BASE_URL` to an absolute API URL
when the frontend is served without the Vite development proxy.

## Current frontend functionality

- Browse, search, favorite, and view details for destinations loaded from
  `GET /api/places`; city-to-region lookup and region filters use
  `GET /api/cities/summary` and
  `GET /api/regions`. Bundled destinations remain available if the API is down.
- Register and log in through `POST /api/auth/register` and
  `POST /api/auth/login`. The returned JWT is held in session storage.
- The profile loads the signed-in account from the protected
  `GET /api/user` endpoint.
- See chosen destinations on an OpenStreetMap map.
- Create, edit, duplicate, delete, and share trip plans.
- Generate an editable itinerary through a guided flow: select discovery interests and regions, choose departure and return dates, then enter a budget. The inclusive trip duration is calculated from the selected dates; matching destinations are ordered by proximity and distributed across trip days.
- Plan a trip day by day: add, reorder, and move destination stops; remove a destination from the trip; record arrival times, visit durations, and notes.
- Track expenses in AMD by category and compare entered expenses with the planned budget.
- Edit the saved profile, switch the site-wide light/dark theme, reduce motion, and clear saved search history.
- View estimated driving routes per day through OSRM. Distance and duration are estimates, not live navigation or traffic information.

For signed-in users, trips, favorites, profile preferences, search history, and
language are stored per account in MySQL through the protected
`GET/PUT /api/user/data` endpoints. Guest changes remain in browser storage and
are imported when an account is first used; account data is loaded before the
screens render. Map tiles and route estimates require an internet connection;
OSRM availability and rate limits are outside this frontend's control.

The itinerary generator offers all ten Armenian marzes and Yerevan, and saves the supplied budget without estimating affordability because the destination catalog has no reliable entrance, transport, or accommodation prices. It recommends destinations whose catalog interest tags match at least one selected interest and a selected region. Regions without matching catalog destinations remain visible and are identified in the generated itinerary.

## Structure

```mermaid
flowchart TD
  Browser[Browser and React Router] --> Screens[Destination, search, map, and profile screens]
  Browser --> Trips[Trip planner and itinerary]
  Trips --> Model[Trip model and browser cache]
  Model --> Sync[Account data synchronization]
  Sync --> API[Spring Boot API and MySQL]
  Trips --> RouteMap[Leaflet route map]
  Screens --> OSM[OpenStreetMap tiles]
  RouteMap --> OSM
  RouteMap --> OSRM[OSRM route service]
```

Authentication uses the backend JWT endpoints. Server-side profiles, favorites,
and trip persistence, PostgreSQL persistence, Flutter screens, and API
documentation are not part of the current backend API.
