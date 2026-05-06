# Agar.io Clone — Ownership & Architecture Doc
*Phase 0 decision record. Update when decisions change.*

---

## Stack

| Concern | Decision | Notes |
|---|---|---|
| Client language | TypeScript | Browser target |
| Server language | TypeScript | Node.js |
| Transport | WebSocket (TCP) | WebRTC considered for Phase 7 optimization |
| Serialization | JSON | Swap candidate in Phase 6; must sit behind an interface |
| Simulation tick rate | 60 Hz | Server-side only |
| Snapshot rate | 20 Hz | Server → client state pushes |
| Max players | 8 (target 20 post-optimization) | Phase 6 concern |

---

## World

| Concern | Decision | Notes |
|---|---|---|
| World size | 100 × 100 units | Small intentionally — easy eat-detection testing; increase post-Phase 1 |
| Boundary | Soft walls | Cells stop at boundary; no death on contact |
| Coordinate origin | Top-left (0, 0) | x increases right, y increases down |

---

## Game Rules

| Concern | Decision | Notes |
|---|---|---|
| Eating threshold | Attacker must be ≥ 1.1× the target's mass | Checked server-side only; client claim rejected |
| Mass on eat | Attacker gains 100% of consumed cell's mass | Instantaneous, server-authoritative |
| Food mass | +1 mass per pellet consumed | |
| Max food | 1 000 pellets (≈ 10% of world area) | Server enforces cap; never exceeded |
| Food spawn rate | +1 pellet per second until cap reached | Server-driven timer; client never spawns food |
| Split merge delay | 15 seconds fixed after split | Server-enforced timer; client cannot trigger merge |

---

## Snapshot Content (Server → Client, 20 Hz)

Each snapshot includes, per visible entity:

- `seq` — last input sequence number processed (for reconciliation)
- Per player cell: `id`, `x`, `y`, `mass`, `radius`
- Per food pellet: `id`, `x`, `y`
- Event list: eat events, death events, merge events that occurred since last snapshot

---

## Server Owns (Authoritative)

The server is the single source of truth for all of the following.
The client is **never trusted** to report or modify these unilaterally.

1. **Authoritative position** — all cell positions as simulated by the server
2. **Mass** — all cell masses; client may not self-report mass changes
3. **All game events**
   - Eat events (cell A consumes cell B)
   - Split events (cell splits into two)
   - Merge events (split cells recombine)
   - Death events (cell eliminated)
4. **Food state** — spawn positions, which food pellets exist, which have been consumed

---

## Client Owns

The client manages these locally. They are **not authoritative** and must never affect server state directly.

1. **Input intent** — cursor position, split keypress, eject keypress; sent to server every tick
2. **Predicted position** — client runs local simulation on input to predict own cell position before server confirmation; reconciled against server state on every snapshot arrival
3. **Rendering state** — interpolated positions, visual effects, UI; purely cosmetic, server does not know or care

---

## Reconciliation Contract

- Client tags every input with a sequence number.
- Server echoes the last processed sequence number in each snapshot.
- On snapshot arrival: client rewinds to authoritative state, re-applies all unacked inputs.
- Predicted position divergence is silently corrected — never reported back to server.
- If client and server disagree on an eat/death event, **server wins, always.**

---

## What the Client Is Never Allowed To Do

- Report its own position as authoritative
- Claim an eat, kill, or mass gain
- Decide food has been consumed
- Trigger a merge unilaterally
- Send a snapshot rate or tick rate override

---

## Codec && ID Generation
A dedicated codec module with encode(gameState) and decode(bytes) functions. Everything else imports from there. Nobody else calls JSON.stringify directly.
And ID generation Server assigns all IDs. When a cell spawns or food spawns, the server picks the ID and tells clients. Clients never invent IDs. Simple, safe, no conflicts.
