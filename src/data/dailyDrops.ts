export interface DailyDropItem {
  id: string;
  dayIndex: number;
  badgeTitle: string;
  academicWord: string;
  phonetic: string;
  definition: string;
  collocation: string;
  band8Sentence: string;
  examinerSecret: string;
  microDrill: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const DAILY_DROPS: DailyDropItem[] = [
  {
    id: 'drop-1',
    dayIndex: 1,
    badgeTitle: 'Academic Subordination Mastery',
    academicWord: 'Substantiate',
    phonetic: '/səbˈstæn.ʃi.eɪt/',
    definition: 'To provide evidence to support or prove the truth of an argument.',
    collocation: 'Substantiate an assertion / claim with empirical evidence',
    band8Sentence: 'The candidate failed to substantiate her central thesis with measurable economic indicators, leaving the argument vulnerable to refutation.',
    examinerSecret: 'Using "substantiate" accurately, instead of "prove" or "show" every time, shows a wider range of academic vocabulary.',
    microDrill: {
      question: 'Which sentence demonstrates the most accurate academic collocation for Writing Task 2?',
      options: [
        'Research proves that social media is bad for minds.',
        'Extensive sociological research substantiates the premise that excessive screen time impairs cognitive focus.',
        'People substantiate that screens make people tired.',
        'Evidence proves the truth very clearly.'
      ],
      correctIndex: 1,
      explanation: '"Extensive research substantiates the premise that..." is a pristine Band 8.5 academic structure avoiding informal absolutes like "proves".'
    }
  },
  {
    id: 'drop-2',
    dayIndex: 2,
    badgeTitle: 'Cohesive Nuance & Hedging',
    academicWord: 'Precipitate',
    phonetic: '/prɪˈsɪp.ɪ.teɪt/',
    definition: 'To cause an undesirable event or situation to happen suddenly or unexpectedly.',
    collocation: 'Precipitate a socioeconomic crisis / sharp decline',
    band8Sentence: 'Unchecked urban sprawl has precipitated unprecedented strain on municipal sewage and transport infrastructure.',
    examinerSecret: 'Replace basic cause words ("make", "lead to", "cause") with "precipitate", "engender", or "catalyze" when they fit the meaning, to show a wider range of vocabulary.',
    microDrill: {
      question: 'Identify the best Band 8 replacement for "The pandemic caused a financial crisis":',
      options: [
        'The pandemic made a financial crisis happen.',
        'The unprecedented health crisis precipitated severe socioeconomic distress worldwide.',
        'The crisis led to big financial trouble everywhere.',
        'Financial trouble was created by the pandemic.'
      ],
      correctIndex: 1,
      explanation: '"Precipitated severe socioeconomic distress" elevates simple vocabulary into sophisticated academic prose.'
    }
  },
  {
    id: 'drop-3',
    dayIndex: 3,
    badgeTitle: 'Reading True/False/Not Given Razor',
    academicWord: 'Infallible',
    phonetic: '/ɪnˈfæl.ə.bəl/',
    definition: 'Incapable of making mistakes or being wrong.',
    collocation: 'An infallible diagnostic tool / methodology',
    band8Sentence: 'Contrary to widespread public perception, biometric identification systems are by no means infallible.',
    examinerSecret: 'In Reading passages, absolute terms like "infallible", "universal", or "unconditional" are often a sign that the answer is False or Not Given, so check the passage carefully.',
    microDrill: {
      question: 'Passage says: "Solar panels usually operate with high reliability in warm climates." Question asks: "Solar energy is an infallible power source." What is the answer?',
      options: ['TRUE', 'FALSE', 'NOT GIVEN'],
      correctIndex: 1,
      explanation: '"Usually operates with high reliability" directly contradicts "infallible" (flawless/incapable of failure), meaning the correct answer is strictly FALSE.'
    }
  },
  {
    id: 'drop-4',
    dayIndex: 4,
    badgeTitle: 'Speaking Part 3 Fluency Anchor',
    academicWord: 'Preponderance',
    phonetic: '/prɪˈpɒn.dər.əns/',
    definition: 'The quality or fact of being greater in number, quantity, or importance.',
    collocation: 'The preponderance of empirical evidence',
    band8Sentence: 'The vast preponderance of evidence indicates that early bilingual exposure enhances cognitive elasticity throughout adulthood.',
    examinerSecret: 'Instead of starting Part 3 answers with "I think most people...", say "The preponderance of contemporary opinion leans toward...".',
    microDrill: {
      question: 'Which opening phrase demonstrates the highest Band 8+ Fluency in Speaking Part 3?',
      options: [
        'Well, I think many people agree with this topic.',
        'The vast preponderance of empirical research indicates that...',
        'In my personal view, lots of folks believe that...',
        'Basically, yes, because it is very good.'
      ],
      correctIndex: 1,
      explanation: '"The vast preponderance of empirical research indicates..." immediately establishes natural native-level academic fluency.'
    }
  },
  {
    id: 'drop-5',
    dayIndex: 5,
    badgeTitle: 'Task 1 Overview Trajectory',
    academicWord: 'Exponential',
    phonetic: '/ˌek.spəˈnen.ʃəl/',
    definition: 'Growing or increasing at a rapid and increasingly steep rate.',
    collocation: 'Exponential growth / trajectory',
    band8Sentence: 'While traditional coal generation underwent a steady plateau, renewable investments exhibited an exponential surge over the subsequent decade.',
    examinerSecret: 'In Task 1, examiners look for macro velocity terms like "exponential surge", "marginal dip", and "erratic fluctuation".',
    microDrill: {
      question: 'In Task 1, what should NEVER be included in the Paragraph 2 Overview?',
      options: [
        'General direction of trends (increase or decrease)',
        'Specific raw numerical data (e.g. "it was 34.2% in 2010")',
        'Highest and lowest overall categories',
        'Significant anomalies or turning points'
      ],
      correctIndex: 1,
      explanation: 'Overviews must strictly summarize qualitative trends. Keep exact figures for the body paragraphs; the overview should give the main trends.'
    }
  }
];
