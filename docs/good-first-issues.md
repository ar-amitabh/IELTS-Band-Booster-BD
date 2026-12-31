# Starter issues

Ready-to-open issues for new contributors. Each is small, needs no deep knowledge of the code, and has a clear finish line.

## 1. Add an academic word list tool
**Labels:** good first issue, content

Add `src/core/wordLists.ts` with 4 topic lists (education, environment, technology, health). Each list has 15 words or phrases with a plain-English meaning and one original example sentence. Show them in the Toolkit. Write the examples yourself; do not copy from books.

## 2. Add tips for Hindi or Urdu speakers
**Labels:** good first issue, content, translation

Copy the shape of the Bangla set in `src/core/languageTips.ts` and add at least 6 tips for another first language, with your own example sentences. The Toolkit picks up the new language automatically.

## 3. Bangla labels for the Toolkit
**Labels:** good first issue, translation

Add a short Bangla line under each Toolkit heading (for example under "Band calculator"). Keep the English. Ask a second Bangla speaker to review the wording in the pull request.

## 4. More practice drills for Speaking Part 1
**Labels:** good first issue, content

Add 3 drills to `src/core/drills.ts` for short Part 1 answers (familiar topics, giving reasons, avoiding one-word answers). Follow the format in CONTRIBUTING.md.

## 5. Print view for the study plan (done)
**Done in #15 by @MakaBaka67.**

**Labels:** good first issue, enhancement

Add a "Print" button to the Study planner that prints the day list cleanly (no header, no buttons) using a print stylesheet.

## 6. Show a chart in the Mock log
**Labels:** good first issue, enhancement

Draw a simple line of overall band per mock date in the Mock log using SVG, with no new dependencies.

## 7. Write tests for the self-check scoring edge cases (done)
**Done in #14 by @MakaBaka67.**

**Labels:** good first issue, tests

Add tests in `src/core/core.test.ts` for `scoreRubric` with exactly half the boxes ticked in each criterion, and for the Speaking rubric.
