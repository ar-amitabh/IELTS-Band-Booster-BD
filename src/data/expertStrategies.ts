import { ExpertStrategy, RewardBadge } from '../types/ielts';

export const EXPERT_STRATEGIES: ExpertStrategy[] = [
  {
    id: 'strat-w1',
    module: 'Writing',
    title: 'The 2-Sentence Overview Formula (Avoid the Band 5 Overview Trap)',
    examinerSecret: 'In the public IELTS Writing band descriptors, the lower bands describe Task 1 answers with no clear overview, while band 7 expects the main trends, differences or stages to be clearly presented. Without a clear overview, Task Achievement usually stays at 5 or 6, however good the vocabulary and grammar.',
    commonTrap: 'Listing data points (e.g. "In 1990 it was 20%, then in 1995 it was 25%") instead of summarizing overarching macro trajectories.',
    solution99: 'Place your Overview in Paragraph 2 right after the introduction. Follow this 2-sentence formula:\nSentence 1: Overall trajectory (Which categories showed net increase vs decrease or remained dominant).\nSentence 2: Standout outlier or contrast (Which category underwent the steepest change or ended highest/lowest). Zero specific numbers in the overview!',
    concreteExample: {
      poor: 'Overall, coal was 40% in 1990 and 50% in 2000, while solar was 5% in 1990 and grew to 22% in 2020.',
      band8: 'Overall, fossil fuel consumption exhibited a general downward trajectory over the surveyed period despite initially dominating the mix, whereas renewable energy sources underwent exponential growth to capture the largest market share by the final year.',
      explanation: 'Notice zero numerical data in the Band 8 overview—only holistic macro trends and qualitative comparisons.'
    },
    bandImpact: 'Helps Task 1 Task Achievement'
  },
  {
    id: 'strat-w2',
    module: 'Writing',
    title: 'The PEEL Body Paragraph Structure for Task 2 (Band 7.5+ TR & CC)',
    examinerSecret: 'Examiners award Band 7+ for Coherence & Cohesion only when each paragraph has one central focus that is extended with explanation and concrete exemplification.',
    commonTrap: 'Listing 3 or 4 superficial bullet-point ideas in a single paragraph without fully explaining any of them.',
    solution99: 'Limit each body paragraph to ONE main idea. Structure it with 4 sentences:\n1. Point: Clear declarative topic sentence.\n2. Explanation: Clarify the causal mechanism (why/how this occurs).\n3. Example: Real-world or hypothetical study case.\n4. Link / Consequence: Conclude the paragraph by tying it back directly to the essay prompt.',
    concreteExample: {
      poor: 'Firstly, technology saves time. Secondly, it connects people across countries. Also, students can learn online easily, which is good for schools.',
      band8: 'The primary merit of remote professional arrangements lies in the substantial reduction of commuter fatigue. By obviating the necessity for daily transit, employees conserve several hours each week, which can subsequently be channeled into recuperative leisure or focused occupational output. For instance, a software developer in Dhaka who no longer spends two hours a day in traffic can use that time to rest or to finish work without interruption, which is likely to improve both wellbeing and output.',
      explanation: 'One central idea (reduction of commuter fatigue) developed thoroughly with an explanation and a specific, believable example. Never invent statistics: examiners reward relevant support, not made-up numbers.'
    },
    bandImpact: 'Helps Task 2 Task Response and Coherence'
  },
  {
    id: 'strat-r1',
    module: 'Reading',
    title: "The 'Not Given' Razor: Eliminate the #1 Reading Trap",
    examinerSecret: 'False means the author explicitly states the opposite. Not Given means the statement could be true in the real world, but cannot be proven or disproven from the text.',
    commonTrap: 'Using your own background general knowledge or logical assumptions instead of strictly what is written on the page.',
    solution99: 'Apply the 2-step verification rule:\nStep 1: Can you identify the specific sentence in the text that DIRECTLY contradicts the statement? If YES -> FALSE.\nStep 2: If the text discusses the broad topic, but does NOT confirm or refute the specific relationship/fact claimed -> NOT GIVEN.\nNever assume!',
    concreteExample: {
      poor: 'Text: "Alexander Fleming discovered penicillin in 1928 after returning from vacation."\nQuestion: "Alexander Fleming was the wealthiest scientist of his generation." -> Student guesses FALSE because scientists aren\'t always rich.',
      band8: 'Correct Answer: NOT GIVEN. The text mentions his discovery and date, but says nothing about his financial status or wealth comparison relative to other scientists.',
      explanation: 'Even if Fleming was not wealthy in real life, the passage provides zero information about his wealth, making it strictly NOT GIVEN.'
    },
    bandImpact: 'Helps True/False/Not Given answers'
  },
  {
    id: 'strat-r2',
    module: 'Reading',
    title: 'The 17-20-23 Pacing Rule (Stop Running Out of Time on Passage 3)',
    examinerSecret: 'The three passages usually get harder as the test goes on, and Passage 3 often includes the writer\'s views and arguments. Splitting the hour evenly often leaves too little time for Passage 3.',
    commonTrap: 'Spending 22 minutes on Passage 1, leaving only 15 minutes for the dense, multi-layered Passage 3.',
    solution99: 'Strict timer breakdown:\n- Passage 1: Finish in 16–17 minutes (fast skimming & factual questions).\n- Passage 2: Finish in 20 minutes.\n- Passage 3: Dedicate 23–24 minutes for the nuanced inference and writer perspective questions.\nIf a question takes >60 seconds, guess, circle it, and move on immediately.',
    concreteExample: {
      poor: 'Spending 4 minutes agonizing over question 7 in Passage 1, resulting in having to randomly guess 8 questions in Passage 3.',
      band8: 'Strictly pacing: 17 mins for Passage 1 allows a full 23 minutes to carefully unpack the dense academic argumentation in Passage 3.',
      explanation: 'Every question is worth exactly 1 mark. A difficult question in Passage 3 carries the same mark as an easy one in Passage 1.'
    },
    bandImpact: 'Helps you reach all 40 questions'
  },
  {
    id: 'strat-l1',
    module: 'Listening',
    title: 'The Self-Correction Filter & The Plural "S" Trap',
    examinerSecret: 'Recordings, especially Parts 1 and 3, often include distractors: a speaker gives one detail and then corrects it. Also, if the correct answer is a plural noun, leaving off the "s" makes the answer wrong.',
    commonTrap: 'Writing down the first number or date you hear before listening to the subsequent modifier sentence.',
    solution99: 'Rule 1: Always listen for pivot markers ("Wait, actually...", "Let me recheck that", "I meant next Tuesday").\nRule 2: During the 30-second preparation time, look at the grammar surrounding each blank. If the sentence reads "a variety of ____", you know the answer must be a plural noun.',
    concreteExample: {
      poor: 'Audio: "We will book the hall for Thursday... oh sorry, Thursday is fully booked, let\'s make it Friday." -> Student writes Thursday.',
      band8: 'Audio: Student anticipates the distractor, listens past the hesitation, and writes Friday.',
      explanation: 'Distractors like this are a common feature of IELTS Listening, so wait for the final answer before you write.'
    },
    bandImpact: 'Helps Listening accuracy'
  },
  {
    id: 'strat-s1',
    module: 'Speaking',
    title: 'Part 3 P.E.E.C. Expansion Formula (Never Run Out of Things to Say)',
    examinerSecret: 'In Speaking Part 3, very short answers make it hard to show the fluency the higher bands describe, which includes speaking at length. Part 3 tests your ability to discuss more abstract issues at length.',
    commonTrap: 'Saying "Yes, I agree because it is good, and that is all."',
    solution99: 'Use the P.E.E.C. framework for every Part 3 question:\n1. Position / Point: Direct answer with high-level stance.\n2. Explain: Why this trend exists.\n3. Example: Broader societal or historical instance.\n4. Counterbalance / Concession: "Having said that...", "On the flip side...".',
    concreteExample: {
      poor: 'Examiner: "Should governments invest in public parks?"\nCandidate: "Yes, because parks have trees and fresh air and people like to walk there."',
      band8: 'Examiner: "Should governments invest in public parks?"\nCandidate: "Undoubtedly. Allocating municipal funds to green spaces is vital for communal well-being, as urban density often induces chronic stress. In major metropolitan centers like Tokyo or London, public gardens serve as essential cognitive buffers against concrete congestion. Having said that, authorities must strike a judicious equilibrium between recreational land and affordable residential development."',
      explanation: 'Demonstrates complex subordination, topical collocations (communal well-being, cognitive buffer, judicious equilibrium), and balanced perspective.'
    },
    bandImpact: 'Helps Speaking Fluency and Coherence'
  }
];

export const REWARD_BADGES: RewardBadge[] = [
  {
    id: 'badge-first-step',
    title: 'First Step',
    description: 'Generated your personalized diagnostic plan and started your IELTS journey',
    icon: '🎯',
    requiredStreak: 1,
    category: 'discipline'
  },
  {
    id: 'badge-3-day-fire',
    title: '3-Day Fire',
    description: 'Maintained a 3-day consecutive study streak without missing a day',
    icon: '🔥',
    requiredStreak: 3,
    category: 'streak'
  },
  {
    id: 'badge-7-day-shield',
    title: 'Weekly Champion',
    description: 'Crushed 7 straight days of dedicated IELTS preparation',
    icon: '⚡',
    requiredStreak: 7,
    category: 'streak'
  },
  {
    id: 'badge-xp-100',
    title: 'Scholar Level I',
    description: 'Earned 100+ preparation XP points',
    icon: '🏆',
    requiredXp: 100,
    category: 'mastery'
  },
  {
    id: 'badge-xp-300',
    title: 'Mastery Level II',
    description: 'Earned 300+ preparation XP through daily tasks and timed drills',
    icon: '💎',
    requiredXp: 300,
    category: 'mastery'
  },
  {
    id: 'badge-band-8',
    title: 'IELTS Elite',
    description: 'Completed 15+ module checkpoints on the road to Band 8+',
    icon: '👑',
    requiredXp: 500,
    category: 'mastery'
  }
];
