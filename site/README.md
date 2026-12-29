# ECHO — Command Centre + Network Intelligence (simulated)
Open `index.html` (homepage) with VS Code Live Server; the app is `command-centre.html` and `network-intelligence.html` (or any static server; the shared state uses sessionStorage, so serve over http).
- Fonts load from Google Fonts (internet needed); the app falls back to system fonts offline. No other dependencies.
- Put your logo at `assets/echo-logo.png`. Until then a text wordmark is shown.
- Seed 1337 (mulberry32): the network and baselines are identical on every load. Reset restores them.
- Demo: Command Centre → Initiate threat scenario → select LAB-PC-07 → Block suspicious connection (blocks LAB-PC-07 → ADMIN-GW-01) → rogue AI adapts via BACKUP-SRV-02 → block again → next route → keep blocking or isolate until contained.
- Risk score = min(100, 0.6×top path probability×100 + 10×compromised + 5×suspicious).
- Everything is simulated locally. No real network is touched.
