# IELTS Wallet — Progress & Plan

**How to use this file:** after every commit, (1) tick the task in the timeline, (2) add a row to the
[Done log](#done-log) with the commit hash, (3) rewrite [Next up](#next-up). Dates after the listening phase are
estimates. Listening is planned to finish by **8 Dec** (about 10 tests a day); later phases assume the usual
pace of about 2 tests a day (see Cambridge 20 on 30 Nov – 1 Dec).

Last updated: **2026-12-13**

---

## Status

| Module | Engine | Cambridge content | Notes |
| --- | --- | --- | --- |
| 🎧 Listening | ✅ `/listening` (JSON-driven, synced transcript, band score, progress API) | **84** tests: every Cambridge book, C1–C21 ×4 (C1–C9 have no audio or cues yet) | Answer finder (`answerQuotes`) on every test added so far |
| 📖 Reading | ✅ `/reading` (JSON-driven, Show answers in passage, Dictionary mode, band score, progress API, Study/Exam mode with 60-minute timer) | **48 / 48**: C21 ×4, C20 ×4, C19 ×4, C18 ×4, C17 ×4, C16 ×4, C15 ×4, C14 ×4, C13 ×4, C12 ×4, C11 ×4, C10 ×4 | No resizable split yet |
| ✍️ Writing | ⚠️ Free essay checker at `/writing-lab` (AI eval + rewrite) | 0 / 48 | No Cambridge Task 1/Task 2 prompts yet |
| 🗣️ Speaking | ⚠️ AI examiner at `/speaking-practice` (Vapi) | 0 / 48 | No Cambridge Part 1–3 questions; minutes spoken not saved |
| 🏁 Full mock tests | ❌ `/mock-tests` cards say "Coming soon", no `/mock-tests/[id]` | — | Needs Listening + Reading + Writing first |

---

## Next up

**Auth bugs** (audit of `main` on 12 Dec; the `ieltswallet/auth` branch is old, so fix these on `main`)

*Done 13 Dec (`c230f52`): items 1–5, the likely causes of "login failed, try again"*: failed DB connects are no longer cached (`getMongoClient()`), 5 s DB timeouts, no duplicate sync on credentials login, friendly message instead of raw DB errors, and the login form requires `result.ok`. Not tested yet with the DB down or on Vercel.

*Done 13 Dec (`c445ef8`): items 7–9*: case-insensitive login lookup, the code screen sends the code and shows send errors, login limits count only wrong passwords. Item 7 still open for production: check for mixed-case emails in the prod DB (the local DB has none).

*Still to do*
6. ~~**Check Atlas Network Access.**~~ Checked 13 Dec: project `ielts-wallet` already allows `0.0.0.0/0` (plus the auto-setup IP), so Vercel's changing IPs can connect. Nothing to change. Security then rests on the DB user's password; that user (`ielts-wallet-bd`) has `atlasAdmin`, more than the app needs (it only needs `readWrite` on its database).

*Other auth bugs*
7. **Old mixed-case emails can't log in.**
   - `authorize()` only tries the email as typed and in lowercase, so an account stored as `Name@Gmail.com` fails when typed `name@gmail.com`.
   - `register`, `forgot` and `reset` already use a case-insensitive collation; use the same in `authorize()`, `syncUserData` and `getUserProfile`.
   - Better: a one-off script that lowercases stored emails (check for duplicates first).
8. **Verification resend errors are swallowed.**
   - When login is refused for an unverified email, `handleNeedsVerification` (AuthPage) fires the resend with `.catch(() => {})`, so a 502 or 429 is silent and the user waits for a code that never arrives.
   - Show the error on the code screen.
   - Emails now go through Resend again (13 Dec). Set `RESEND_API_KEY` and `EMAIL_FROM` (on a domain verified in Resend) in `.env.local` and on Vercel, or production sign-up fails with a 502.
9. **Login rate limits count successful logins too** (10 per IP+email, 30 per email per 15 min). It's also in-memory per instance, so limits differ between instances. Fix: count only failed attempts. A shared store (Upstash) can come later.
10. ~~**Revoked sessions still pass the middleware.**~~ Done 13 Dec (`20945d2`): `RECHECK_MS` 5 min → 1 min. The jwt callback clears the cookie on revocation, then the middleware redirects. Not tested live yet (needs a second session to revoke).
11. ~~**Retest after the fixes**~~ Done 13 Dec against the local dev server, with a throwaway account (deleted after): 24/24 checks passed.
    - sign-up → email → code → login; login before verifying refused; wrong code refused
    - wrong password and unknown email get the same message; account stored mixed-case logs in with lowercase
    - forgot → email → reset → login; old password stops working
    - settings password change: wrong current password refused, re-sign-in works, the other session is logged out within 1 minute
    - DB unreachable: friendly message after 5 s, failed connection not cached, real error logged
    - Still to do by hand: **Google login**, and clicking through the screens (the checks used the same API calls the forms make)

**Cambridge 9–1 listening** (added 13 Dec, no audio yet)
1. Upload the C9–C1 audio to R2 as `cambridge-{1..9}/test-N/part-N.mp3`, then run `scripts/align-transcript.py` on each test for cues
2. Check the C9–C1 answer keys against the book (taken from jumpinto's explanations)
3. Open a Cambridge 1 test in the browser: first book with 41–42 questions and single-picture questions

**Next session** (Listening 48 / 48 🎉, Phase 1 done)
1. Phase 2 QA: recheck the answer keys for C10–C17, open every book, submit one test per book, check the band score and dashboard progress
2. Try Teacher Mode in the browser (draw, erase, undo, switch parts)
3. Open a PR from `listening` to `main`

**Reading** (branch `reading`, engine done, **48 / 48** 🎉)
1. Check the C12, C11, C10, C9, C8, C7, C6, C5, C4, C3, C2 and C1 answer keys against the book (taken from jumpinto's explanations, not a pasted key)
2. Add Clear answers to `ReadingTest.tsx`; try Study/Exam mode in the browser (listening and reading), including a real tab switch for the warning toast
3. Try Teacher Mode in the browser on both panes (draw, scroll, erase, undo, switch passages)
4. Open a PR from `reading` to `main`

---

## Definition of done: one listening test

- [ ] Every "Questions X–Y" block added as a group, in book order, Q1–40 each exactly once
- [ ] Answers **and every variant** copied from the answer key on the same day (Cambridge 20 needed four `fix:` commits afterwards)
- [ ] Map / plan image saved in `public/assets/maps/listening/cambridge-{book}-test-{n}-part-{p}.jpg`
- [ ] Transcript with `cues` from `scripts/align-transcript.py` (audio from R2)
- [ ] No run of 3+ sentences sharing one cue (the `small.en` model can drop a stretch of audio, as in C18 T3 Part 1; fix those cues from the `small` model's word timings)
- [ ] `answerQuotes` for every question, so the answer finder works
- [ ] Page opens with no schema errors and `npm test` passes
- [ ] One commit: `feat(listening): Cambridge {book} Test {n} questions and synced transcripts`
- [ ] Row added to the Done log below

---

## Timeline

### Phase 1: Listening content, Cambridge 19 → 10 (5 Dec – 8 Dec)

Target: all 48 listening tests by **Tue 8 Dec**, so about 10 tests a day (five times the usual pace).
No buffer days, so check each answer key while you add the test.

- [x] **Sat 5 Dec** (10 tests): C19 Test 3, Test 4 · C18 Tests 1–4 · C17 Tests 1–4 ✅ (C17 finished on 6 Dec)
- [x] **Sun 6 Dec** (10 tests): C16 Tests 1–4 · C15 Tests 1–4 · C14 Test 1, Test 2
- [x] **Mon 7 Dec** (10 tests): C14 Test 3, Test 4 · C13 Tests 1–4 · C12 Tests 1–4 ✅ (C12 finished on 10 Dec)
- [x] **Tue 8 Dec** (8 tests): C11 Tests 1–4 · C10 Tests 1–4. **Listening 48 / 48** 🎉 ✅ (finished on 10 Dec)

### Phase 2: Listening wrap-up (9 – 10 Dec)

- [ ] **Wed 9 Dec**: Recheck the answer keys for C10–C17 (C18 and C19 were entered straight from the key). Open every book, submit one test per book, and check the band score and dashboard progress
- [ ] **Thu 10 Dec**: Run `npm run lint` and `npm run build`. Delete the old Book 1 listening placeholder data (`src/app/practice/cambridge/data/book1/listening`) if it is still unreachable. Fix the "Books 1–19" text in `src/app/practice/page.tsx`, `HeroSection.tsx` and the README. Open a PR to `main`. Optional: keep highlights after a reload (`Highlighter.tsx` shortcut)

### Phase 3: Reading (11 Dec – 10 Jan)

- [x] **11 – 14 Dec: Engine.** Copy the listening pattern: ✅ (done 10 Dec; 60-minute timer in Exam mode 12 Dec; no resizable split yet)
  - `data/reading/cambridge-{book}/test-{n}.json` with a zod schema and loader
  - Passage on the left, questions on the right, reusing the resizable split view from the transcript
  - Reuse the note, table, MCQ, checkbox and matching components; add True/False/Not Given and Yes/No/Not Given (MCQ with fixed options) and matching headings
  - 60-minute timer, Academic reading band table, submit to the progress API with a `module` field
  - Worked example: C21 Test 1
- [x] **15 Dec – 10 Jan: Content.** Two tests a day, C21 → C10, Fridays as buffers (48 tests) ✅ (48 / 48, finished on 12 Dec)

### Phase 4: Writing (11 – 25 Jan)

- [ ] **11 – 13 Jan: Engine.** `data/writing/cambridge-{book}/test-{n}.json` holds Task 1 (prompt and chart image) and Task 2 (prompt). Add a 60-minute timer and a word count, score with the existing `/api/ai/writing-eval`, and save the result
- [ ] **14 – 25 Jan: Content.** One book a day (8 short prompts per book), C21 → C10

### Phase 5: Speaking (26 Jan – 10 Feb)

- [ ] **26 – 29 Jan: Engine.** `data/speaking/…` holds Part 1 questions, the Part 2 cue card and the Part 3 discussion. Feed them into the existing Vapi session at `/speaking-practice/realtime`, and save each session and its minutes (fixes the `totalMinutesSpoken` shortcut in `api/user/analytics`)
- [ ] **30 Jan – 10 Feb: Content.** One book a day, C21 → C10

### Phase 6: Full mock tests and analytics (11 – 24 Feb)

- [ ] `/mock-tests/[id]`: Listening, then Reading, then Writing (Speaking optional), with a timer for each section, resume support and a combined band report. Replace the "Coming soon" cards
- [ ] Progress analytics page (listed as "In Development" in the README)

### Phase 7: Launch hardening (25 Feb – 7 Mar)

- [ ] Rate limit: move the in-memory limiter to a shared store (`src/lib/auth/rate-limit.ts`)
- [x] Shorten the revoked-session window (`src/lib/auth/auth.ts`) — 1 min, `20945d2`
- [ ] Real IELTS calendar data in place of generated slots (`src/lib/ielts/calendar-events.ts`)
- [ ] README: replace the placeholder links (live demo, Discord, docs) and the made-up stats

---

## Done log

| Date | What | Commit |
| --- | --- | --- |
| 2026-11-26 | Listening module: JSON-driven Cambridge 10–21, book cards, test picker with previous band | `c05ce0e`, `077e06d` |
| 2026-11-29 | Side-by-side transcript, answer boxes, highlighting, live synced transcript, answer finder | `8ca735a`, `1c758d6`, `7b7161f` |
| 2026-11-29 | Listening submit + progress APIs | `da2a3fe` |
| 2026-11-29 | C21 Test 1 | `e91eedb`, `4bfe560` |
| 2026-11-30 | C21 Test 2, Test 3, Test 4; resizable transcript split view | `091a7fa` … `12d1129`, `b88cd13` |
| 2026-11-30 | C20 Test 1 | `e6bde3c`, `7e06d6e` |
| 2026-12-01 | C20 Test 2, Test 3 (map), Test 4 | `46a93eb`, `070488e`, `55c01e7` |
| 2026-12-02 | Answer-key fixes: C20 T1–T4, C21 T2 | `8b3668b`, `ac18317`, `871b7c8`, `60a40f5`, `b90eb63` |
| 2026-12-02 | C19 Test 1 (map) | `b0d8712` |
| 2026-12-03 | C19 Test 2 | `5266dfd` |
| 2026-12-05 | C19 Test 3 (answers checked against the key) | `b7a0611`, `7b4dcc8` |
| 2026-12-05 | C19 Test 4 (answers from the key; Cambridge 19 complete) | `9fa3aa5` |
| 2026-12-05 | C18 Test 1 (answers from the key) | `14347d2` |
| 2026-12-05 | C18 Test 2 (map; answers from the key) | `fb07629` |
| 2026-12-05 | C18 Test 3 (answers from the key; Part 1 cues 4–13 set by hand) | `198e4e1` |
| 2026-12-05 | C18 Test 4 (answers from the key; Cambridge 18 complete) | `f756553` |
| 2026-12-05 | C17 Test 1 (answers from the key; cues fixed by hand in P1, P3, P4); `## ` note headings now render | `e3375fe` |
| 2026-12-06 | C17 Test 2 (answers from the key the user pasted; Part 3 end cues set by hand) | `af9aaeb` |
| 2026-12-06 | C17 Test 3 (no key pasted: answers worked out from the transcript; Part 4 opening cues set by hand) | `1e128d8` |
| 2026-12-06 | C17 Test 4 (no key pasted: answers worked out from the transcript; Cambridge 17 complete) | `7c0599c` |
| 2026-12-06 | C16 Test 1 (plan map; answers from the key the user pasted; Part 3 end cues set by hand) | `19c31b0` |
| 2026-12-06 | Note titles centred and bold; gap-fill flowcharts (`flowchart: true` on note-completion) | `545d97d` |
| 2026-12-06 | C16 Test 2 (no key pasted: answers worked out from the transcript; Part 1 and Part 4 end cues set by hand) | `5ea42a1` |
| 2026-12-06 | C16 Test 3 (no key pasted: answers worked out from the transcript; Part 3 and Part 4 end cues set by hand) | `4c5e17a` |
| 2026-12-06 | C16 Test 4 (map; answers from the key the user pasted; P2 and P3 cues fixed by hand; Cambridge 16 complete) | `e656c4e` |
| 2026-12-06 | Fix: run-on sentences ("walking.5", "Zumba.15") split in C16 T2 and T3 transcripts | `fd6985c` |
| 2026-12-06 | C15 Test 1 (table; answers from the key the user pasted; P1 and P3 cues fixed by hand) | `0e27ff0` |
| 2026-12-06 | C15 Test 2 (map + table; answers from the key; `answerQuotes` for all 40; P4 opening cues set by hand) | `a9b51ff` |
| 2026-12-06 | Answer finder (`answerQuotes`) for C16 T1–T4 and C15 T1 | `9b3b8dc` |
| 2026-12-06 | Fix: answer finder for C21 Test 4 (had no `answerQuotes`, so no Show answers button) | `77be153` |
| 2026-12-06 | Answer finder (`answerQuotes`) for C17–C20 (16 tests); C20 T4 P2 run-on sentence split, its cue estimated | `effaea2` |
| 2026-12-06 | Book card and test modal redesign (number as cover, per-test progress, band-first rows) | `733c9c1` |
| 2026-12-06 | C15 Test 3 (answers from the key the user pasted; `answerQuotes` for all 40) | `6aa57e5` |
| 2026-12-07 | C15 Test 4 (map; no key pasted: answers worked out from the transcript; Cambridge 15 complete) | `104cd79` |
| 2026-12-07 | C14 Test 1 (form; answers from the key the user pasted; P4 opening cues set by hand) | `41a81d2` |
| 2026-12-07 | C14 Test 2 (notes + castle plan; answers from the key the user pasted) | `53c5811` |
| 2026-12-07 | C14 Test 3 (notes, checkbox ×2, matching ×2; answers from the key the user pasted) | `d6ced6f` |
| 2026-12-07 | C14 Test 4 (notes, matching ×3, checkbox ×2, MCQ; answers from the key the user pasted; Cambridge 14 complete) | `d258e9b` |
| 2026-12-07 | Flowchart steps can place the letter dropdown mid-sentence with `{{id}}` | `ddf847d` |
| 2026-12-07 | C13 Test 1 (table, map, flowchart; answers from the key the user pasted) | `01c51b1` |
| 2026-12-07 | Flowcharts can end with a box that has no question (`flowchartEnd`); added to C13 T1 | `3bffe4e` |
| 2026-12-07 | C13 Test 2 (notes, MCQ, checkbox ×2, matching; answers from the key the user pasted; P2 and P4 opening cues set by hand) | `906112a` |
| 2026-12-07 | Fix C14 Test 2 Part 4 opening cues (shared one time; set by hand) | `9491d35` |
| 2026-12-07 | C13 Test 3 (notes, matching ×2, checkbox ×2, MCQ; answers from the key the user pasted; no hand-fixed cues needed) | `74967e9` |
| 2026-12-07 | C13 Test 4 (notes, MCQ ×2, matching, checkbox ×2; answers from the key the user pasted; P4 opening cues set by hand; Cambridge 13 complete) | `cb5104f` |
| 2026-12-07 | C12 Test 1 (notes, MCQ ×2, checkbox, matching; answers from the key the user pasted; P4 opening cues set by hand) | `db228b2` |
| 2026-12-10 | C12 Test 2 (notes, MCQ ×2, matching, flowchart matching; answers from the key the user pasted; P4 opening cues set by hand) | `a42b74c` |
| 2026-12-10 | C12 Test 3 (notes, checkbox ×2, MCQ ×2, table, flowchart matching; answers from the key the user pasted; Q22/Q23 split into two flowchart steps) | `91179a3` |
| 2026-12-10 | C12 Test 4 (notes, MCQ, map, table, matching ×2; answers from the key the user pasted; map image added) | `d236a38` |
| 2026-12-10 | C11 Test 1 (notes ×2, map, MCQ ×10, notes; answers from the key the user pasted; map image added) | `09b832c` |
| 2026-12-10 | C11 Test 2 (notes, checkbox ×5, plan, MCQ ×6, notes; **no key pasted: answers worked out from the transcripts**; plan image added) | `fc966fe` |
| 2026-12-10 | C11 Test 3 (MCQ ×2, sentence completion, matching ×2, table, notes; answers from the key the user pasted) | `e2e5125` |
| 2026-12-10 | C11 Test 4 (table, matching ×2, basement plan, checkbox ×3, MCQ, notes; answers from the key the user pasted) | `1b1a056` |
| 2026-12-10 | C10 Test 1 (notes, table, checkbox, notes, MCQ, notes ×2; answers from the key the user pasted; P1 postcode cues set by hand) | `245a992` |
| 2026-12-10 | C10 Test 2 (notes, MCQ, matching, checkbox ×2, MCQ, notes; answers from the key the user pasted; no hand-fixed cues needed) | `541a145` |
| 2026-12-10 | C10 Test 3 (notes, checkbox, MCQ, matching ×2, MCQ, notes; answers from the key the user pasted; no hand-fixed cues needed) | `21fec81` |
| 2026-12-10 | C10 Test 4 (notes, table ×2, MCQ ×2, checkbox ×2, matching, notes; answers from the key the user pasted; no hand-fixed cues needed; **Listening 48 / 48**) | `a32fe0c` |
| 2026-12-10 | Phase 2: lint (0 errors) and build pass; removed unreachable Book 1 listening placeholder data | `04102ab` |
| 2026-12-10 | Phase 2: "Books 1–19" text changed to Books 10–21 (practice page, hero, README; README test count 76 → 48) | `3b65e2e` |
| 2026-12-10 | Phase 3 prep: demo reading JSON for C10–C21 (48 files, 3 passages, Q1–40) and `reading:demo` generator, on new branch `reading` | `f5c4282` |
| 2026-12-10 | Phase 3: reading engine (`/reading`, Show answers, Dictionary mode, `tfng` type, shared submit/progress) and C21 Test 1 | `fa56244` |
| 2026-12-10 | Removed `/practice` (hub, placeholder Cambridge pages, prep-materials, old submit API); all links now go to `/listening` and `/reading` | `3e862cc` |
| 2026-12-11 | Listening Teacher Mode: drawing overlay with pen, line, arrow, rectangle, circle, eraser, 8 colours, undo | `e915d23` |
| 2026-12-11 | Reading Teacher Mode: same toolbar as listening, one drawing layer each for the passage and questions panes | `2952dcb` |
| 2026-12-11 | Reading C21 Test 2 (answers from the key the user pasted; `answerQuotes` for all 40) | `e36324e` |
| 2026-12-11 | Reading C21 Test 3 (answers from the key the user pasted; `answerQuotes` for all 40; Q13 wording finished from the cut-off screenshot) | `8f9fc3e` |
| 2026-12-11 | Reading C21 Test 4 (flowchart; answers from the key the user pasted; `answerQuotes` for all 40; Cambridge 21 reading complete) | `9218c9c` |
| 2026-12-12 | Reading C20 Test 1 (answers from the key the user pasted; `answerQuotes` for all 40) | `2840fdb` |
| 2026-12-12 | Reading C20 Test 2 (two checkbox pairs; answers from the key the user pasted; `answerQuotes` for all 40) | `7dfeca9` |
| 2026-12-12 | Reading: passage title and subtitle centred | `2c1b769` |
| 2026-12-12 | Dictionary mode: no question-mark cursor, hovered word is underlined | `aede126` |
| 2026-12-12 | Fix: Turbopack build error from `::highlight` in globals.css (rule now inline in Dictionary) | `c5c687b` |
| 2026-12-12 | Study / Exam mode for listening and reading (exam: countdown start, locked audio, 2-min review, 60-min reading timer, leave warning) | `29b591c` |
| 2026-12-12 | Exam mode: warning modal from the 2nd tab switch; styled 'Leave the exam?' modal for in-app links | `31785bd` |
| 2026-12-12 | Book cards: faint headphones (listening) / open book (reading) icon behind the content, livens on hover | `3c7d9ec` |
| 2026-12-12 | Matching headings: roman-numeral options (i–x) | `f36af7b` |
| 2026-12-12 | Reading C20 Test 3 (first matching-headings test; answers from the key the user pasted; `answerQuotes` for all 40) | `7c1bdba` |
| 2026-12-12 | Reading C20 Test 4 (answers from the key the user pasted; `answerQuotes` for all 40; Cambridge 20 reading complete) | `1345f4a` |
| 2026-12-12 | Reading C19 Test 1 (answers from the key the user pasted; `answerQuotes` for all 40) | `28c7b31` |
| 2026-12-12 | Reading C19 Test 2 (answers from the key the user pasted; `answerQuotes` for all 40) | `d7be229` |
| 2026-12-12 | Reading C19 Test 3 (answers from the key the user pasted; `answerQuotes` for all 40) | `364f9c1` |
| 2026-12-12 | Reading C19 Test 4 (answers from the key the user pasted; `answerQuotes` for all 40; Cambridge 19 reading complete) | `3dc96b7` |
| 2026-12-12 | Reading C18 Test 1 (answers from the key the user pasted; `answerQuotes` for all 40) | `5e21b89` |
| 2026-12-12 | Reading C18 Test 2 (answers from the key the user pasted; `answerQuotes` for all 40) | `6a3d2cd` |
| 2026-12-12 | Reading C18 Test 3 (answers from the key the user pasted; `answerQuotes` for all 40) | `c08346f` |
| 2026-12-12 | Reading C18 Test 4 (answers from the key the user pasted; `answerQuotes` for all 40; Cambridge 18 reading complete) | `54fa925` |
| 2026-12-12 | Reading C17 Test 1 (answers from the key the user pasted; `answerQuotes` for all 40) | `38e403c` |
| 2026-12-12 | Reading C17 Test 2 (answers from the key the user pasted; `answerQuotes` for all 40) | `8137a6b` |
| 2026-12-12 | Reading C17 Test 3 (answers from the key the user pasted; `answerQuotes` for all 40) | `a885756` |
| 2026-12-12 | Reading C17 Test 4 (answers from the key the user pasted; `answerQuotes` for all 40; Cambridge 17 reading complete) | `38b1c5e` |
| 2026-12-12 | Reading C16 Test 1 (answers from the key the user pasted; `answerQuotes` for all 40) | `4c56f05` |
| 2026-12-12 | Reading C16 Test 2 (answers from the key the user pasted; `answerQuotes` for all 40) | `85b438c` |
| 2026-12-12 | Reading C16 Test 3 (answers from the key the user pasted; `answerQuotes` for all 40) | `7b40d60` |
| 2026-12-12 | Reading C16 Test 4 (answers from the key the user pasted; `answerQuotes` for all 40; diagram image on note-completion; Cambridge 16 reading complete) | `caaf8b6` |
| 2026-12-12 | Reading: dropped `answerQuotes` for all 84 NOT GIVEN answers (C21–C16), so Show answers highlights nothing for them | `1723f38` |
| 2026-12-12 | Reading C15, C14, C13, C12, C11, C10 Tests 1–4 from jumpinto (C15–C13 checked against the key the user pasted; C12–C10 answers from jumpinto's explanations); diagrams and passage pictures in `public/assets/maps/reading`; optional passage `image`; bold option ranges and NB in instructions. **Reading 48 / 48** | `7fd6619` |
| 2026-12-12 | react-toastify for app messages (payment errors, Settings/Profile/password status, exam tab-switch warning); browser Back in exam mode opens the "Leave the exam?" modal | `66e4a07` |
| 2026-12-12 | IELTS-style question bar (shared `PartBar`) for reading and listening: numbers for the open part, "0 of 13" for the others, ✓ submits; beside the audio player in listening; checkbox questions count per letter | `6e38114` |
| 2026-12-12 | Reading C9 Tests 1–4 from jumpinto (answers from its explanations; check against the book); reading-only `READING_BOOKS` 9–21; short-answer and flow-chart groups; turbine diagram and Venus transit picture. **Reading 52 tests** | `4d61e25` |
| 2026-12-12 | Reading C8 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `READING_BOOKS` 8–21; table + diagram split, classify questions; three diagrams. **Reading 56 tests** | `eff8e64` |
| 2026-12-12 | Reading C7 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `READING_BOOKS` 7–21; route-map question; passage pictures. **Reading 60 tests** | `f70125f` |
| 2026-12-12 | Reading C6 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `READING_BOOKS` 6–21; branching flow-chart. **Reading 64 tests** | `79e27cd` |
| 2026-12-12 | Reading C5 Tests 1–4 from jumpinto (answers from its explanations, T2 Q28–40 read from the passage; check against the book); `READING_BOOKS` 5–21; brain diagram, Nile map. **Reading 68 tests** | `40a0c96` |
| 2026-12-12 | Reading C4 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `READING_BOOKS` 4–21; untitled passages allowed (also fixes C6 T4 P3 "?"). **Reading 72 tests** | `43442a6` |
| 2026-12-12 | Reading C3 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `READING_BOOKS` 3–21; one-number "choose TWO" checkbox. **Reading 76 tests** | `49c6267` |
| 2026-12-12 | Reading C2 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `READING_BOOKS` 2–21; examples inside gap groups. **Reading 80 tests** | `b656237` |
| 2026-12-12 | Reading C1 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `READING_BOOKS` 1–21; 38–41-question tests. **Reading 84 tests** | `2409796` |
| 2026-12-12 | Matching drop-downs sit beside the statement; book cards restyled as covers with the book's year (`BOOK_YEAR`) | `53a390e` |
| 2026-12-13 | Listening C9 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 9–21; park map and water-heater diagram. No audio/cues yet. **Listening 52 tests** | `b759108` |
| 2026-12-13 | Listening C8 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 8–21; park plan and Red Hill map; first "choose THREE" listening checkboxes. No audio/cues yet. **Listening 56 tests** | `d0d9e3a` |
| 2026-12-13 | Listening C7 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 7–21; boat-trip map, float diagram, park plan. No audio/cues yet. **Listening 60 tests** | `996bbfa` |
| 2026-12-13 | Listening C6 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 6–21; Rosewood House map, Neolithic Ireland map. No audio/cues yet. **Listening 64 tests** | `d23078c` |
| 2026-12-13 | Listening C5 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 5–21; no pictures in this book. No audio/cues yet. **Listening 68 tests** | `204e151` |
| 2026-12-13 | Listening C4 Tests 1–4 from jumpinto (answers from its explanations; check against the book; T2 Q6–8 follow the transcript instead); `BOOKS` 4–21; Riverside plan, accommodation chart. No audio/cues yet. **Listening 72 tests** | `07ddc2a` |
| 2026-12-13 | Listening C3 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 3–21; nine maps/diagrams, map answers use the book's option letters. No audio/cues yet. **Listening 76 tests** | `2a031b6` |
| 2026-12-13 | Listening C2 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 2–21; room-number and pie-chart images. No audio/cues yet. **Listening 80 tests** | `d18e2e5` |
| 2026-12-13 | Listening C1 Tests 1–4 from jumpinto (answers from its explanations; check against the book); `BOOKS` 1–21; 41/42-question tests now allowed for book 1, results show the real total. No audio/cues yet. **Listening 84 tests** | `8113ba5` |
| 2026-12-13 | Auth fixes 1–5: failed Mongo connect not cached (`getMongoClient()` replaces `clientPromise`), 5 s DB timeouts, `events.signIn` skips credentials and catches errors, precomputed `DUMMY_HASH`, friendly login error for DB failures, LoginForm/AuthPage require `result.ok` | `c230f52` |
| 2026-12-13 | Auth fixes 7–9: case-insensitive email in `authorize()`, unverified-login code screen sends the code and shows errors (`sendOnOpen`), login rate limit counts only failed attempts (`isLimited`/`recordFailure`) | `c445ef8` |
| 2026-12-13 | Emails back on Resend (resend SDK, emails built in code), EmailJS removed; needs `RESEND_API_KEY` + `EMAIL_FROM` | `4c0e7ef` |
| 2026-12-13 | Code emails sent from Gmail (`GMAIL_USER` + App Password, Nodemailer); Resend kept for when a domain is verified | `fdeec3a` |
| 2026-12-13 | Auth fix 10: revoked sessions (password change/reset) stop working within 1 min instead of 5 (`RECHECK_MS`) | `20945d2` |

| 2026-12-13 | Auth retest (item 11): 24/24 checks passed on localhost (sign-up, verify, login, mixed-case, forgot/reset, settings password change + other-session logout, DB down). Google login still to test by hand | — (test only) |
| 2026-12-13 | Auth item 6: Atlas IP access list already has `0.0.0.0/0`, nothing to change. Noted the DB user has `atlasAdmin` | — (check only) |
