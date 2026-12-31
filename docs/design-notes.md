# Design notes: comfortable study on a screen

Why the app looks the way it does. Each choice is marked by how strong the evidence is. Pages were read on 1 January 2027 (Bangladesh time). Several were read as summaries or author copies, and that is noted. If you change the design, change this file too.

**The short version:** make text bigger, keep it dark on light, keep lines short, remove what doesn't teach, and let the student adjust the page. No color was found to make people study better.

## What research supports

| Finding | Evidence | What the app does |
| --- | --- | --- |
| **Bigger text reads better, up to a point.** | 104 people read Wikipedia articles at six sizes from 10 to 26 points, with eye tracking. Readability and understanding improved up to 18 points. Line spacing mattered less, but the tightest and the loosest spacing hurt understanding ([summary of Rello, Pielot and Marcos, 2016](https://editingresearch.byu.edu/?p=10398)). | Most text was 12 pixels. It is now 15 or 16, small notes are 13, and **Reading comfort** offers two larger sizes. |
| **Dark text on a light page beats light on dark for close reading.** | Three experiments with 35 to 170 adults each found better proofreading with dark on light, for younger and older people, and a bigger gain at small sizes ([Piepenbrock's dissertation](https://docserv.uni-duesseldorf.de/servlets/DerivateServlet/Derivate-31413)). The rooms were dim, and sunlight wasn't tested. | The light page is the default, unless the phone or computer is set to dark. Dark boxes inside light pages are gone. |
| **Medium line length.** | In a review, about 55 letters a line gave better understanding than 100, and readers liked it best, though longer lines were often read faster ([Dyson, 2004](https://gwern.net/doc/design/typography/2004-dyson.pdf)). | Paragraphs stop at about 70 letters. Before, some ran past 150. |
| **Extra "interesting" things hurt learning.** | 58 studies with more than 7,500 students: jokes, videos, music and other extras that don't teach the point lowered learning ([Washington State University on Sundararajan and Adesope, 2020](https://news.wsu.edu/press-release/2020/03/19/seductive-details-inhibit-learning)). Most lessons were only 6 to 12 minutes long. | Blinking, bouncing and shrinking effects, color gradients and shadows are gone. |
| **Movement can distract people or make them feel sick.** | [WCAG 2.3.3](https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions) asks for a way to switch it off. | One short fade when something opens. Nothing at all if the device asks for reduced motion. |
| **Contrast and target size.** | WCAG AA asks for 4.5 to 1 for normal text. [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/understanding/target-size-minimum.html) asks for targets of at least 24 by 24 pixels. | A test checks the main color pairs on all three pages. Buttons are 44 pixels high on touch screens. |
| **Fast answers to a tap feel smooth.** | Google's guide calls [200 milliseconds or less](https://web.dev/articles/optimize-inp.md) good. | Fewer fonts to download, no blur effects, and fades of 0.18 seconds. |

## Promising, but weaker

- **A warm page.** 341 Spanish speakers read short texts on ten colored backgrounds. Peach, orange and yellow were read fastest and blue-grey slowest, with and without dyslexia. White wasn't tested, so this doesn't show that warm beats white ([Rello and Bigham, 2017](https://www.changedyslexia.org/publications/pdfs/2017-ASSETS-Good%20Background%20Colors.pdf)). That is why **Warm** is a choice and not the default.
- **Pleasant design.** Across 33 samples and 2,924 people, pleasant colors and friendly shapes gave small to medium gains in learning and motivation. The authors say that the reason is unclear, and there may be publication bias ([Brom and others, 2018, author copy](https://artemis.ms.mff.cuni.cz/main/papers/emodesign_manuscript_1rev_180928_FINAL_norev.pdf)).
- **People differ.** In a study of reading charts, the best mode, light or dark, varied from person to person, and often wasn't the one people said they preferred ([2024 preprint](https://arxiv.org/html/2409.10841v1)). It tested charts, not reading. So students can choose, and try more than one.
- **Short breaks.** Breaks of up to 10 minutes gave small gains in energy and less tiredness (22 samples, 2,335 people). They didn't clearly improve results on demanding mental tasks ([Albulescu and others, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9432722/)). The app doesn't push breaks. That could be a later idea.
- **Phones are fine for reading.** 276 people understood articles about as well on a phone as on a computer, but slowed down on hard ones ([Nielsen Norman Group](https://www.nngroup.com/articles/mobile-content/)).

## Common beliefs we did not use

- **"Blue helps you focus" or "red helps with details."** A repeat of that well-known study with 263 people, against 69 in the first one, didn't find the effect ([Steele, 2013](https://www.psychologicalscience.org/video/failure-to-replicate-the-mehta-and-zhu-2009-color-effect.html)). Our blue-green is a matter of taste. We keep red and orange for errors and warnings, so that they stand out.
- **"Blue light from screens causes eye strain, so filter it."** A review of 17 trials of blue-light glasses found probably no short-term difference in eye tiredness, with low certainty ([Cochrane review, 2023](https://pubmed.ncbi.nlm.nih.gov/37593770/)). It tested glasses, not page colors. We make no eye-health claim about the Warm page.
- **"Dark mode is better for your eyes."** See the reading results above. It is still there for people who like it or study in the dark.

## Bangla

We found no solid study on the best size or spacing for Bangla on screens. A conference summary calls that research ["sparse"](https://atypi.org/presentation/investigating-readability-research-for-native-bangla-readers/). So these are design judgements: Bangla uses Noto Sans Bengali, gets more space between lines because its letters stack, and is never letter-spaced. If you read Bangla every day, please tell us what feels wrong.

## The palette

| Name | Color | Used for |
| --- | --- | --- |
| River | `#226571` | Main buttons, links, the open tab |
| Ink blue | `#3f5d95` | Second accent |
| Mist | `#f4f7f6` | Light page |
| Paper | `#fbf1e4` | Warm page |
| Night | `#111a1f` | Dark page |
| Ink | `#1a262c` | Text |

_Researched and drafted by Claude (AI) for the maintainer, who should check the sources before relying on them._
