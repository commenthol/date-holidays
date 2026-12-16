# Bug Fix Report: Missing commonly recognized holidays for Canada Nova Scotia (CA-NS)

## 1. Repository and bug summary

- Repository: `commenthol/date-holidays` (npm package `date-holidays`), default branch `master`, local checkout at commit `7d018047` (v4.0.1).
- Reported issue: [#669 "Missing holidays for Canada NS"](https://github.com/commenthol/date-holidays/issues/669), opened 2026-09-18 by `jasonstapledlp`, still open and unanswered at the time of fixing.
- Bug: the holiday calendar for Canada, Nova Scotia (`new Holidays('CA', 'NS')`) did not return Easter Monday, Victoria Day, Thanksgiving Day or Boxing Day in any year, although the official Government of Nova Scotia holiday chart explicitly lists Easter Monday and Victoria Day as commonly recognized holidays and Thanksgiving Day and Boxing Day as designated retail closing days.
- Category: date correctness (incomplete regional calendar output).
- No existing issue or open pull request covered this fix; the only open CA-related activity was none (checked open PRs #610, #672, #743-#754 on 2026-12-15).

## 2. Original reproduction steps

```js
import Holidays from 'date-holidays'
const hd = new Holidays('CA', 'NS')
hd.getHolidays(2026) // or hd.getHolidays(2025)
```

Observed output for 2026 contained 15 entries; the following dates were absent: `2026-04-06` (Easter Monday), `2026-05-18` (Victoria Day), `2026-10-12` (Thanksgiving), `2026-12-26` (Boxing Day). The same four days were absent for 2025 (`2025-04-21`, `2025-05-19`, `2025-10-13`, `2025-12-26`) and for every year in 2015-2029.

Verified against the official source used for this fix: https://novascotia.ca/lae/employmentrights/holidaychart.asp (chart for 2025 and 2026: Thanksgiving Day 2025-10-13 and 2026-10-12; Boxing Day 2025-12-26 and 2026-12-26; the "Non-Statutory Holidays" paragraph names Easter Monday, Victoria Day and Natal Day as commonly recognized days).

## 3. Observed incorrect behavior

- `getHolidays(2025)` / `getHolidays(2026)` for `CA-NS` returned the six paid general holidays, Remembrance Day and national observances, plus Natal Day (`optional`), but none of the four missing days.
- Filtering by any type returned an incomplete Nova Scotia calendar; users of payroll or scheduling tools built on this library could not see these days at all, which is exactly the regression reported in issue #669 after the provincial scoping commits.

## 4. Confirmed root cause

The province block for Nova Scotia in `data/countries/CA.yaml` only defined three rules: Heritage Day, Natal Day (`type: optional`) and Remembrance Day. The country-level rules do not contain Victoria Day, Thanksgiving or Boxing Day, because commits `284c321a`, `6232f7e4` and `cf32e15b` (July 2026) deliberately scoped Victoria Day, Thanksgiving and Boxing Day to the provinces where they are paid general holidays. Nova Scotia was left with no entry for these four days, so they disappeared from the province calendar entirely instead of being kept as non-statutory entries. Easter Monday was never defined for Nova Scotia.

Affected module: holiday data for country `CA`, state `NS`. Engine code is not affected.

## 5. Implementation details

Added four rules to the `NS` block of `data/countries/CA.yaml`, all typed `optional`, with a `@source` comment pointing to the official chart:

- `monday before 05-25`: Victoria Day / Fête de la Reine
- `easter 1`: Easter Monday (standard name via `_name`)
- `2nd monday after 10-01`: Thanksgiving / Action de grâce
- `12-26`: Boxing Day (standard name via `_name`)

Why this fix works:

- The four rules use the exact date patterns already proven by other provinces (`AB`, `BC`, `MB`, `NT`, `NU`, `ON`, `QC`, `SK`), so the computed dates match the official chart (Thanksgiving 2025-10-13 / 2026-10-12; Victoria Day 2025-05-19 / 2026-05-18).
- Typing them `optional` is factually correct: the Labour Standards Code does not treat them as paid general holidays. It follows the project's own precedent for exactly this situation: Alberta Easter Monday (`optional`), Ontario Civic Holiday (`optional`), Manitoba Remembrance Day (`optional`, also a retail closing day) and Nova Scotia Natal Day (`optional`). Filtering by `public` still returns only the statutory days, so the provincial scoping intent is preserved.
- The fix is data-only; no engine, build or configuration file was touched.

## 6. Exact modified files

- `data/countries/CA.yaml` (modified: NS block, 4 rules and source comment added)
- `test/fixtures/CA-NS-2015.json` ... `test/fixtures/CA-NS-2029.json` (15 fixture files regenerated with the project's own fixture writer, +4 entries each)

Newly created files: none (besides this report).

## 7. Regression tests added

The repository's regression mechanism for holiday data is the fixture set under `test/fixtures/`. All 15 `CA-NS` fixtures (2015-2029) were regenerated with `npx mocha test/all.mocha.js --writetests --countries CA`, which adds one entry per new rule per year, e.g. for 2026:

```json
{ "date": "2026-04-06 00:00:00", "start": "2026-04-06T03:00:00.000Z", "end": "2026-04-07T03:00:00.000Z",
  "name": "Easter Monday", "type": "optional", "rule": "easter 1", "_weekday": "Mon" }
```

`git diff test/fixtures` confirmed that no fixture outside `CA-NS-*` changed.

## 8. Tests and checks executed (actual results)

| Check | Command | Result |
| --- | --- | --- |
| Fixture regeneration | `npx mocha test/all.mocha.js --writetests --countries CA` | 210 passing |
| Unit test suite (default years) | `npm test` | 5712 passing, exit 0 |
| Unit test suite (CI mode) | `TEST_XXL=1 npm test` | 9516 passing, exit 0 |
| Lint | `npm run lint` (eslint) | exit 0, no findings |
| Build | `npm run build` (yaml + rollup) | exit 0 (pre-existing external-dependency warnings only) |
| Reproduction before fix | manual `node` snippet | 4 dates missing for 2025 and 2026 |
| Reproduction after fix | manual `node` snippet | 4 dates present with correct dates and `optional` type |
| Diff review | `git status`, `git diff --stat`, `git diff --check` | only the 16 intended files, no whitespace errors |

Checks that cannot run locally: GitHub Actions CI (`ci.yml`, Node 24 and 26 matrix, runs `npm run ci`). It will run on the pull request.

## 9. Branch and commit

- Branch: `fix/ca-ns-commonly-recognized-days` (based on `master` at `7d018047`)
- Commit: see `git log -1` on that branch; commit message `fix(CA-NS, #669): add commonly recognized holidays`
- Author/committer: `abhijeet117 <abhijeetkumarsah92@gmail.com>` (repository-local git config)
- DCO: the repository has no DCO requirement (no DCO bot, no mention in CONTRIBUTING.md), so no `Signed-off-by` trailer was added. No GPG/SSH signing requirement exists.

## 10. Known limitations and notes

- The four days are typed `optional`, so filtering `getHolidays(year, 'public')` for Nova Scotia intentionally does not include them. This matches the official chart and the maintainer's provincial scoping approach. If maintainers prefer `observance` for any of them, it is a one-word change per rule.
- `BUG_FIX_REPORT.md` is included in the local commit per the contributor's request. If maintainers prefer not to carry the report in the repository, it can be dropped from the branch before merging without affecting the fix.

## 11. Remaining GitHub actions (reserved for the VS Code agent)

- Verify GitHub authentication is `abhijeet117` (`gh auth status`, `gh api user`).
- Re-check upstream `master` and open PRs before pushing (issue #506 shows CA data was recently touched by the maintainer).
- Push `fix/ca-ns-commonly-recognized-days` to a fork under `abhijeet117` and open the PR against `commenthol/date-holidays` `master`.
- PR title: `fix(CA-NS): add commonly recognized holidays`.
- Monitor the CI workflow and address any CI feedback on the same branch.
