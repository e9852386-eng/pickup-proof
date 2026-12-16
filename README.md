# Pickup Proof

Should a studio book a new voice take when a line changes? This offline exercise gives an agent eight short counterexamples. A new actor usually means recasting. A new actor **and a blank line** means waiting for a translation. Matching words under a different cue ID require reconciliation before a booking.

Every scene is fictional. The decision rules are specific to this exercise. They do not assess audio quality or determine whether a translation is correct.

## Inspect the saved evidence

Use Node 24 and npm from the repository root.

~~~sh
npm ci --ignore-scripts --no-audit --no-fund
npx --no-install knolo receipt verify evidence/proof.json --pack evidence/files.v5
npx --no-install knolo receipt cite evidence/proof.json --pack evidence/files.v5
~~~

The saved query is **tidepool**. The actor and words are unchanged, but cue F17 became F71. Expected decision **RECONCILE**. See demo/cases/tidepool.md. Verification checks the integrity of the retrieved evidence. It cannot certify the editorial judgment.

| Pin | Value |
|---|---|
| SHA-256 | 7581c330374c46b1d9009693f3d4107d0b54d59e79a2f6ab677a9b4474bb6157 |
| stateRoot | sha256-2a062a2d61ffeee85787999a50cdbb57a6ddc7c0753d566042c6a4b633494783 |

## Rebuild and replay

~~~sh
cd demo
node build.cjs
npx --no-install knolo-box build --config box.json
node check.cjs
~~~

The generator writes only the eight fixtures in cases and a local config. Only cases is indexed. The test starts the local MCP server, searches for each case by label, checks the top excerpt against the fixture, and exports, verifies and cites the final receipt. Fresh builds can have new timestamps and pins. Compare each receipt with its own image. Keep out and box.json private because they contain local paths.

| Case | Difference | Expected |
|---|---|---|
| jetty | Unchanged line | KEEP |
| harbor | Revised wording | RECORD |
| lantern | Different performer | RECAST |
| anchor | Blank text plus different performer | HOLD |
| fogbank | Unapproved rewrite | HOLD |
| tidepool | Changed cue ID | RECONCILE |
| breakwater | Different locale | RECONCILE |
| sailcloth | Different terminal punctuation | REVIEW |

Created with OpenAI Codex. Apache-2.0. No external dialogue or audio is included.
