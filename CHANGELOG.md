# Changelog

All notable changes are listed here. Versions follow [semantic versioning](https://semver.org/).

## [Unreleased]

### Added
- **AI comments with your own key** in the Writing Lab (optional, 18 or older): sign in with OpenRouter or paste a key, and a free AI model comments on the essay by quoting it. No band is shown, comments about sentences the student never wrote are dropped, and the key is kept only in the open tab. See SECURITY.md.
- **Reading comfort** menu: light, warm or dark page, and three text sizes, remembered on the device.
- `docs/design-notes.md`: what research supports about comfortable on-screen study, what it does not, and how the design uses it.
- **Sprint Guide** tab, merged from IELTS Sprint and free to use without a plan: 60 tips paraphrased from British Council, IDP and examiner advice, band 7 Writing frames (five Task 2 types, Task 1 Academic, three General Training letters) with annotated model answers, Speaking phrase banks and models, Listening and Reading playbooks, traps for each skill, a 12-day countdown, test-day checklist and a dated "what's new in IELTS" timeline.
- **Practice zone**: test-timed practice timer with fresh questions, read-aloud Listening drills (number pairs, phone numbers, spelled names, dates, prices and a Part 1 form), a Reading passage with headings, completion and multiple choice, a True/False/Not Given quiz and spot-the-mistake.
- `src/core/sprint.ts`: answer checking that forgives spaces and capitals but not spelling, plus read-aloud helpers, with tests.
- **Print** button in the Sprint planner that prints the full study plan without menus or buttons (#15, thanks @MakaBaka67).
- Tests for the halfway point of the Writing and Speaking self-checks (#14, thanks @MakaBaka67).
- **Daily Plan** tab: the daily scheduler, the weak-area focus card and the weakness check were built but no tab opened them; they now have their own tab.

### Changed
- Calmer study design: soft blue-green and ink blue replace cobalt and coral, text is about a quarter larger, lines are shorter, labels are in sentence case, and nothing blinks, bounces or slides. Reduced-motion settings are respected.
- Only a slim row of tabs stays on screen while scrolling, and every tab is in it at every screen size.
- One font for English and one for Bangla, instead of three for English. The Bangla font downloads only when Bangla is on the page.
- An essay in the Writing Lab is kept when you open another tab of the app and come back.
- Earlier in this version, the default theme became IELTS Sprint's: cobalt blue and coral on ink-tinted neutrals, Sora headings and Source Sans 3 body text, in light and dark mode.

### Fixed
- The plan questions, the weakness check and the study timer now have proper dark-mode colours, and pale grey text is darker everywhere.
- The daily scheduler's reminder card promised push, email and SMS reminders that were never sent and asked for an email or phone number; it is replaced by a pointer to the calendar (.ics) export.
- Removed tip figures that had no source, such as band gains and losses ("+1.0 Band", "-0.5 Band"), invented percentages ("80% of wrong answers", "90% of the time") and time savings ("Saved 35 min/day"). Useful tips were reworded without the number. Figures with a source stay, for example Task 2 counting twice as much as Task 1. The AI weakness check is also told not to invent band numbers.
- New students no longer see three sample mistakes in their weakness log as if they had made them; the log starts empty.
- The weak-area focus card no longer quotes invented statistics, and its button now says what it really does.
- Review days and the light day before the test were labelled with one skill (for example "Listening"); they now say "All skills".
- `npm run build:demo` and `npm run clean` now also work in the Windows command prompt.
- The toolkit's privacy line now says what really stays on your device; the README notes that fonts load from Google Fonts.
- Corrected claims that went beyond the official band descriptors or had no source: the Task 1 overview "cap", an invented survey statistic in a model paragraph, "guaranteed" and "99%" labels, and fixed-timing claims about Listening distractors.

## [0.1.0] - 2026-12-26

First open-source release.

### Added
- **IELTS Sprint**: sprint planner with Build, Push and Sharpen phases, longer weekend days and a dress rehearsal at your real test times; daily habits checklist with a streak; review routine and error log whose top 3 weak question types feed the plan; computer-delivered test tips; weekly practice set for the weakest skill.
- Offline **Toolkit**: band calculator with routes to a target overall band, Listening/Reading raw score converter, day-by-day study and mock planner with calendar (.ics) export, mock test log, Writing Task 1/Task 2 and Speaking self-checks.
- **Tips for Bangla speakers**: eleven common mistakes with fixes and short practices.
- Live automatic checks in the Writing Lab (length, paragraphs, repetition, linking words, contractions).
- Static demo mode and a GitHub Pages workflow, so anyone can try the app without installing it.
- Unit tests for all core logic and CI that tests, type-checks and builds every change.
- MIT licence, README, contributing guide, issue and pull request templates.

### Changed
- AI feedback and Firebase cloud backup are now optional and configured through environment variables.
- Every band shown is labelled as an estimate; unsupported "official" claims removed.
- The server limits request size and AI requests per visitor.

### Fixed
- `npm install` failed because of a conflicting esbuild version.
- Rule-based daily schedules could give tasks negative minutes.
