<!-- HEADER: logo, name, language switch and one sentence on what it does and for whom -->
<p align="center"><img src="logo_challenge.png" alt="Challenge for Change logo" width="180"></p>

# Priori Dique Chosica

**English** | [Español](README.es.md)

A web and mobile system for the people who look after the mudslide (huaico) protection dikes in Lurigancho-Chosica (Lima, Peru): inspect them in the field, decide which ones to attend first, and plan the work.

<!-- SUMMARY: the 30-second version for a recruiter -->
- **Problem:** dozens of dikes spread across several ravines, with no single place to see their condition or decide where to act first.
- **Solution:** an Android app that works offline for field inspectors, a web app for the planner, and an API with a spatial database behind both.
- **Context:** built for the Challenge for Change. It covers the full stack: database, API, web, mobile app, geographic analysis and cloud deployment.
- **In numbers:** 81 structures across 7 ravines, 49 automated tests, deployed on Render and Supabase.

> It supports human decisions. It does not certify structural safety, does not issue official alerts, and its scenario viewer is not a hydraulic prediction.

<!-- HIGHLIGHTS: each line is something that can be shown in the code -->
## Highlights

| | |
|---|---|
| **Works without internet** | The inspector saves inspections and photos on the phone and syncs later, without creating duplicates |
| **Explainable priority** | A transparent formula, versioned and stored with every calculation |
| **Traceable** | Every correction keeps who, when, why, before and after, in an audit log the database refuses to change |
| **Honest data** | Locations, inspections and exposure estimates are labeled documented, estimated or demo |
| **81 structures loaded** | From public reports (52 dikes from the 2024 Comptroller report, plus later structures), with estimated locations where the sources give none |

<!-- SCREENSHOTS: real captures of the Android app, from the capturas_app folder -->
## The mobile app

| Sign in | Assigned dikes | Dike record | Damage |
|---|---|---|---|
| <img src="capturas_app/01_ingreso.png" width="180"> | <img src="capturas_app/02_lista.png" width="180"> | <img src="capturas_app/03_ficha_dique.png" width="180"> | <img src="capturas_app/05_dano.png" width="180"> |
| **Material and erosion** | **Machinery access** | **Photos** | **My submissions** |
| <img src="capturas_app/06_material_erosion.png" width="180"> | <img src="capturas_app/08_maquinaria.png" width="180"> | <img src="capturas_app/09a_fotos.png" width="180"> | <img src="capturas_app/11_mis_envios.png" width="180"> |

<!-- FEATURES: everything each app lets its user do, screen by screen -->
## What each app does

**Web app, for the planner** (12 sections)

| Section | What it does |
|---|---|
| Dashboard | Summary of dike condition and ongoing work |
| Map | All structures on a map, with their status and details |
| Inventory | Register and edit structures, with a reason for each change; Excel download |
| Dike record | Full history of one structure: inspections, photos, priority, works; PDF download |
| Assign inspections | Send inspections to inspectors, with a deadline and instructions |
| Review inspections | Check what inspectors sent, see the photos, validate or correct with a reason |
| Priorities | Ranking by the priority formula, with the reason when a dike has no score; record justified decisions; Excel download |
| Works (interventions) | Plan and follow repairs; finishing a work needs a field check before the dike counts as working again |
| Machinery routes | Pick dikes and get a road route for heavy vehicles from the base, with the visit order |
| Mudslide simulator | Animated downhill path from one or more dikes, with the homes in the area |
| Change history | Who changed what, when and why, with before and after |
| Users and settings | Create accounts by role, change passwords, set the base for routes |

**Android app, for the field inspector**

Sign in once, then work offline: list of assigned dikes, dike record, a guided inspection form (accompanying specialist, damage, clogging and erosion on a 0 to 3 scale, access road, machinery access and the last point a vehicle can reach, photos by type, GPS and notes), and a "My submissions" screen that shows what is still waiting to be sent.

<!-- DIAGRAM: the parts of the system and where each main technology comes into play -->
## Architecture

```mermaid
flowchart LR
    I([Inspector]) --> M["Android app<br/>React Native + Expo"]
    M <--> L[("Phone storage<br/>SQLite")]
    P([Planner]) --> W["Web app<br/>React + Mantine + MapLibre"]
    M -- "sync when online" --> A["REST API<br/>Node.js + Fastify"]
    W --> A
    SH["Shared package<br/>priority formula + Zod schemas"] -.-> A
    SH -.-> W
    A --> D[("PostgreSQL + PostGIS")]
    A --> S[("Private photo storage<br/>S3")]
    A --> R["Road routing<br/>openrouteservice / Valhalla"]
    G["Geographic analysis<br/>Python"] -- "seed data" --> D
```

<!-- TECHNOLOGIES: each library, the folder or file where it is imported, and what it does there -->
## Technologies

| Technology | Where it is used | What for |
|---|---|---|
| TypeScript | API, web, mobile | One language across the system, with types |
| Node.js + Fastify | `apps/api` | REST API, CORS, login rate limit (10 per minute) |
| postgres (postgres.js) | `apps/api/src/db.ts` | Parameterized SQL queries, no ORM |
| Zod | `packages/shared/src/schemas.ts`, `apps/api` | Validate every input |
| Argon2 (`@node-rs/argon2`) + JWT (`jose`) | `apps/api/src/auth.ts` | Password hashing, sessions and short-lived upload tokens |
| PostgreSQL + PostGIS | `apps/api/migrations` | Data and locations |
| S3 (Supabase Storage) | `apps/api/src/storage.ts` | Private evidence photos, local disk in development |
| ExcelJS, PDFKit | `apps/api/src/routes/reports.ts` | Excel and PDF reports |
| React + Mantine | `apps/web` | Planner interface |
| TanStack Query | `apps/web/src/pages` | Load and refresh server data |
| MapLibre | `apps/web` map, routes, scenarios and dike detail pages | Maps without license fees |
| React Native + Expo | `apps/mobile` | Android app |
| expo-sqlite | `apps/mobile/src/db.ts` | Offline queue |
| expo-crypto | `apps/mobile/src/sync.ts` | SHA-256 of each photo before upload |
| Expo SecureStore | `apps/mobile/src/api.ts` | Keep the session safe on the phone |
| Expo Location and ImagePicker | `apps/mobile/src/screens/Inspection.tsx` | GPS and photos |
| Python (rasterio, shapely, pyproj) | `tools/geodata` | Ravine channels, estimated locations, exposed population |
| Vitest | `apps/api`, `packages/shared` | 49 automated tests |
| Docker Compose | `infra` | Local database |
| GitHub Actions | `.github/workflows` | Daily health check that keeps the free hosting awake |
| Render + Supabase | cloud | Hosting on free tiers |

<!-- EXPANDABLE SECTIONS: click to open. Detail for a technical interviewer: how each part works, why, and which file to read -->
## How it works and why

<details>
<summary><b>How a dike gets its priority</b></summary>

```
E = (D + C + A) / 9     damage, clogging and active erosion, each from 0 to 3
X = N / Nmax            exposed people, relative to the most exposed dike
P = E × X
```

- If any of D, C or A is missing, no priority is calculated, and the reason is shown.
- Each recalculation is stored as a new batch that is never changed, so an old ranking can be explained later.
- P is a relative index, not a probability of failure. Operational urgency is recorded apart and does not change P.

**Why:** a simple formula can be explained to the person who decides and audited afterwards. Code: `packages/shared/src/priority.ts`, `apps/api/src/services/priority.ts`.
</details>

<details>
<summary><b>How offline sync works</b></summary>

```mermaid
sequenceDiagram
    participant Phone
    participant API
    Phone->>Phone: save inspection and photos in SQLite
    Note over Phone: later, with connection
    Phone->>API: send inspection with a local UUID
    API-->>Phone: confirmed (sending again does not duplicate)
    Phone->>API: ask for an upload link, send each photo with its SHA-256
    API-->>Phone: confirmed
    Phone->>API: send corrections with their reason
```

**Why:** the ravines do not always have signal. Nothing is deleted from the phone until the server confirms, and a failed photo does not block its inspection. Code: `apps/mobile/src/sync.ts`.
</details>

<details>
<summary><b>How the visit route is built</b></summary>

1. openrouteservice (heavy vehicle profile) if there is a key.
2. Otherwise the public Valhalla server (truck profile).
3. If neither answers, straight lines with a clear warning.

Without a road service, the visit order uses nearest neighbor plus 2-opt. The planner can change the order by hand, with a reason.

**Why:** the route must never be the reason the system stops working, and machinery access still needs a person to confirm it in the field. Code: `apps/api/src/services/routing.ts`.
</details>

<details>
<summary><b>How locations and exposed population were estimated</b></summary>

The source report lists the dikes without coordinates, so they were estimated:
- Ravine channels from a 30 m elevation model (flow direction D8).
- Documented mesh coordinates used as anchors.
- Exposed people from OpenStreetMap buildings in the downstream corridor, times an occupancy factor and the average household size.

Every estimate is labeled as such in the app and can be replaced with field data, with an audit trail. It is a geographic estimate, not a hydraulic model. Code: `tools/geodata`.
</details>

<details>
<summary><b>Security and roles</b></summary>

- Three roles: administrator, planner and inspector. Inspectors only see what is assigned to them.
- The user is reloaded on every request, so a disabled account loses access at once.
- Row level security is on and public database roles have no privileges: only the API reaches the data (`apps/api/migrations/003_bloquear_api_publica.sql`).
- Audit log, priority batches and exposure estimates are protected by database triggers against updates and deletes.
- Photo upload links expire in 15 minutes and the checksum is verified. Downloads need a session and permission on the dike.
</details>

<!-- SKILLS: the abilities this code proves, in the words job postings use. Basis for a CV -->
<details>
<summary><b>Skills shown in this project</b></summary>

- **Backend:** REST API design with Node.js, Fastify and TypeScript; input validation with Zod; idempotent endpoints; PDF and Excel report generation.
- **Data and GIS:** PostgreSQL schema design and SQL migrations; PostGIS spatial data; audit trails and immutable records with triggers; geospatial analysis in Python (rasterio, shapely, pyproj) on elevation models and OpenStreetMap data.
- **Mobile:** React Native with Expo; offline-first design with a local SQLite queue and background sync; camera, GPS and secure storage.
- **Frontend:** React single-page app with Mantine, TanStack Query and interactive MapLibre maps.
- **Security:** role-based access control, Argon2 password hashing, JWT sessions, rate limiting, row level security, file integrity checks with SHA-256.
- **Integration:** third-party routing APIs with fallbacks (openrouteservice, Valhalla); S3-compatible object storage.
- **Algorithms:** nearest neighbor plus 2-opt route ordering; D8 flow direction on a terrain model.
- **Testing and tools:** automated API and unit tests with Vitest; monorepo with npm workspaces; Docker Compose; GitHub Actions; cloud deployment on Render and Supabase.
- **Product:** turning public reports into a working data model; transparent, explainable decision rules; clear labeling of estimated data.
</details>

<details>
<summary><b>What the automated tests check</b></summary>

49 tests: 40 API tests against a real database (`apps/api/test/api.test.ts`) and 9 unit tests of the formula (`packages/shared/src/priority.test.ts`).

- **Access:** wrong password and missing token are rejected; a disabled user loses access at once; inspectors only reach their assignments.
- **Inspections:** syncing twice does not duplicate; values out of range are rejected; the priority sent by a client is ignored.
- **Priority:** the formula matches the documented example; nothing is calculated with missing data; past calculations cannot be altered.
- **Operations:** finishing a repair does not mark the dike as working; routes, Excel and PDF reports; photo checksums.
</details>

<details>
<summary><b>Design decisions</b></summary>

| Decision | Reason |
|---|---|
| TypeScript everywhere | Formula and validations shared by API and web |
| Fastify with plain SQL | Light, and the SQL stays explicit and readable |
| PostGIS | The data is geographic |
| MapLibre | No map license fees |
| Android only, installed by APK | Real offline use, without needing an app store |
| Free tiers, standard tools | Zero budget, and it can move to paid or municipal hosting without a rewrite |

Full list, in Spanish: [implementation decisions](docs/especificacion/00_TRANSFERENCIA/04_DECISIONES_DE_IMPLEMENTACION.md).
</details>

<details>
<summary><b>Limits and next steps</b></summary>

- Dike locations are estimated and need GPS verification in the field.
- The damage criteria need review by a specialist.
- The scenario viewer shows a terrain corridor, not water depth, speed or arrival time.
- Free hosting sleeps when idle.

Details, in Spanish: [status and limitations](docs/especificacion/00_TRANSFERENCIA/03_ESTADO_Y_LIMITACIONES.md).
</details>

<details>
<summary><b>Run it locally</b></summary>

Requirements: Node 20 or later (developed on Node 22) and Docker Desktop.

```bash
npm install
npm run db:up                      # PostGIS on localhost:5433
cp .env.example .env.local         # local values
cd apps/api
ENV_FILE=.env.local npm run migrate
ENV_FILE=.env.local npm run seed   # loads 81 structures and creates users
ENV_FILE=.env.local npm run dev    # API on http://localhost:3000
# in another terminal, from the repository root
npm run dev -w apps/web            # web on http://localhost:5173
```

The seed reads user passwords from `SEED_ADMIN_PASSWORD`, `SEED_PLANNER_PASSWORD` and `SEED_INSPECTOR_PASSWORD`; if they are missing, it generates random ones and writes them to `credenciales-iniciales.txt`, which git ignores.

Tests: `npm test`. The API tests run against a separate PostGIS test database, set in a `.env.test` file at the repository root, and empty its tables first. To build the APK (JDK 17 and Android SDK): `cd apps/mobile && npm install && npx expo prebuild -p android`, then `gradlew assembleRelease` inside `android`.
</details>

<!-- MORE DOCUMENTATION: the full specification behind the code -->
## More documentation

[Full specification](docs/especificacion) (in Spanish).

<!-- LICENSE: what others may do with this code -->
## License

[MIT](LICENSE).
