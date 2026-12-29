# ECHO — Threat Intelligence & Attack Prediction

These two pages are additive features built into the existing ECHO prototype. Existing Command Centre and Network Intelligence assets are retained; the only edit to an existing source file is the addition of the two navigation links in `js/app.js`.

## Run locally

1. Extract the `echo` folder.
2. From inside it run `python -m http.server 8000` (or use VS Code Live Server).
3. Open `http://localhost:8000/index.html`.
4. Choose **Threat Intelligence** or **Attack Prediction** in the left navigation.

No API key, paid service, or backend is required. All activity is synthetic and local. Existing ECHO state uses the original seed-1337 network.

## Threat Intelligence

- Run demo advances through AGENT-07 peer-rare tool use, a four-minute endpoint log gap, and a decoy touch confirmed by a second source.
- Bayesian posterior starts at 2% and applies likelihood ratios 8, 12 and 40 in sequence. The decision score is posterior confidence × 40; false-alarm cost is adjustable.
- Evidence is PROVEN only when at least two independent sources are present; otherwise it is SUSPECTED.
- Event trails are sealed with SHA-256(previous hash + canonical JSON). Edit and deletion controls demonstrate post-seal tamper detection. The page explicitly states that sealing cannot vouch for pre-seal events.
- Searchable indicator list and identity selector are included.

## Attack Prediction

- Dijkstra ranks routes using edge cost `-ln(p)`.
- Edge probability uses seeded trust, service-port exposure and destination sensitivity.
- 500 deterministic Monte Carlo trials estimate node spread probabilities.
- Select an entry point, select a route, and recalculate after changing the simulated network in the existing ECHO pages.

## Scope and implementation note

This archive is the original static HTML/CSS/JavaScript ECHO prototype, extended in-place rather than migrated to React/FastAPI. The two requested pages reuse its seeded graph, simulation state, shell and visual theme. No live system is accessed. The requested language toggle and independent backend API are not included in this static-prototype extension.
