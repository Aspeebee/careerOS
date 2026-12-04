import { JUDGE_ROADMAP_DATA } from './judgeRoadmapData';

export const JUDGE_DEMO_PROFILE = {
  id: 'ananya-judge-demo',
  name: 'Ananya',
  stage: 'class10',
  language: 'English',
  studentSummary:
    'Ananya just finished Class 10 in Hyderabad. She loves Biology and solving coding puzzles, and wants to build affordable healthcare tools.',
  interests: ['Biology & Life Sciences', 'Python & Coding', 'HealthTech AI'],
  strengths: ['Curiosity', 'Structured Thinking', 'Self-Driven Learning'],
  qaHistory: [
    {
      questionNumber: 1,
      question: 'Favorite subjects?',
      answer: 'Biology & Life Sciences and Coding',
    },
    {
      questionNumber: 2,
      question: 'What do friends ask help for?',
      answer: 'Explaining science & fixing apps',
    },
    { questionNumber: 3, question: 'Real-world problem to solve?', answer: 'Healthcare & Biotech' },
    { questionNumber: 4, question: 'Free Saturday afternoon?', answer: 'Coding or experimenting' },
    {
      questionNumber: 5,
      question: 'Comfort with Maths?',
      answer: 'Comfortable with regular effort',
    },
    { questionNumber: 6, question: 'Stream interest after 10th?', answer: 'BiPC + Maths / Coding' },
    { questionNumber: 7, question: 'Ideal work environment?', answer: 'Tech / Innovation Lab' },
    { questionNumber: 8, question: 'Exams vs Portfolio?', answer: 'Mix of both' },
    { questionNumber: 9, question: 'Weekly time available?', answer: '4-6 hours / week' },
    { questionNumber: 10, question: 'Top career priority?', answer: 'Helping people / impact' },
  ],
  discoveredPaths: [
    {
      id: 'bioinformatics-ai',
      title: 'Bioinformatics & HealthTech AI Engineer',
      tagline: 'Combine Biology with Coding to build smart healthcare & genomics tools',
      matchPercent: 95,
      whyFitsYou:
        'You enjoy both life sciences and technology/problem-solving—this rare intersection lets you use Python and data to solve real medical problems.',
      futureScope:
        'Rapidly booming in India across genomics startups, Apollo/Tata Digital Health, drug discovery labs, and global biotech.',
      salaryRangeIndia: '₹6–14 LPA entry-level; ₹22–45+ LPA with 4–6 years experience',
      emergingAlternative: 'AI Drug Discovery Analyst or Digital Twin Health Modeler',
      streamGuidance: {
        recommendedStream: 'BiPC with Maths (PCMB) or MPC + Biology self-study (Class 11–12)',
        subjectsToFocus: ['Biology', 'Mathematics', 'Computer Science / Python'],
        entranceExams: ['IISER IAT', 'CUET UG', 'VITEEE (Bioengineering)', 'EAMCET'],
        studyNotes:
          'Keeping both Biology & Maths in Class 11-12 keeps engineering, biotech, AND research doors open.',
      },
      starterSkills: ['Python Basics', 'Biology Foundations', 'Data Analysis', 'Git & GitHub'],
      whyThisExplanation:
        'Recommended because your answers highlighted strong curiosity in both Biology/Healthcare and Coding/Problem-solving.',
    },
    {
      id: 'applied-ai-software',
      title: 'Full-Stack & Applied AI Developer',
      tagline: 'Build web apps and practical AI tools used by millions in India',
      matchPercent: 88,
      whyFitsYou:
        'Your curiosity for building things and tech puzzles makes software + AI a strong fit.',
      futureScope:
        'India’s digital infrastructure creates strong demand for builders who ship real apps.',
      salaryRangeIndia: '₹5–12 LPA starting; ₹18–40+ LPA as a senior builder',
      emergingAlternative: 'AI Product Builder or Indie SaaS Maker',
      streamGuidance: {
        recommendedStream: 'MPC (Maths, Physics, Chemistry)',
        subjectsToFocus: ['Mathematics', 'Computer Science', 'Physics'],
        entranceExams: ['JEE Main', 'TS/AP EAMCET', 'CUET UG'],
        studyNotes: 'Start free with CS50x and freeCodeCamp.',
      },
      starterSkills: ['Python Basics', 'Web Basics', 'Git & GitHub'],
      whyThisExplanation: 'Strong secondary option if you lean further into software engineering.',
    },
    {
      id: 'biotech-clinical-research',
      title: 'Biotechnology & Biomedical Innovator',
      tagline: 'Design sustainable diagnostics, vaccines, and medical breakthroughs',
      matchPercent: 86,
      whyFitsYou: 'Your passion for biology and helping people matches core biomedical research.',
      futureScope: 'India is a global biopharma hub with expanding genomics and diagnostics labs.',
      salaryRangeIndia: '₹4.5–9 LPA starting; ₹15–30 LPA in R&D leadership',
      emergingAlternative: 'Synthetic Biology & Climate-Bio Engineer',
      streamGuidance: {
        recommendedStream: 'BiPC (Biology, Physics, Chemistry)',
        subjectsToFocus: ['Biology (NCERT)', 'Chemistry'],
        entranceExams: ['NEET UG', 'IISER IAT', 'CUET UG'],
        studyNotes: 'NCERT Class 11-12 Biology is the gold standard.',
      },
      starterSkills: ['Biology Foundations', 'Scientific Research'],
      whyThisExplanation: 'Pure life-sciences focus if you prefer wet-lab research over software.',
    },
  ],
  chosenPath: {
    id: 'bioinformatics-ai',
    title: 'Bioinformatics & HealthTech AI Engineer',
    tagline: 'Combine Biology with Coding to build smart healthcare & genomics tools',
    matchPercent: 95,
  },
  roadmap: JUDGE_ROADMAP_DATA,
  completedMilestones: ['st-1', 'st-2', 'st-3', 'mt-1'],
  skills: [
    { name: 'Python Basics', currentLevel: 4, targetLevel: 4, category: 'Technical' },
    { name: 'Biology Foundations', currentLevel: 3, targetLevel: 5, category: 'Domain' },
    { name: 'Data Analysis', currentLevel: 2, targetLevel: 4, category: 'Technical' },
    { name: 'Git & GitHub', currentLevel: 2, targetLevel: 3, category: 'Portfolio' },
  ],
  quizScores: {
    'Python Basics': { score: 5, total: 5, date: '2026-12-01T10:00:00.000Z' },
  },
  weeklyPlan: {
    weekNumber: 2,
    focusTheme: 'Week 2: Connect Biology to Data & Enter INSPIRE',
    adaptationNote:
      'Adapted from Ananya’s Week 1 check-in ("Finished Python loops and uploaded DNA calculator to GitHub!").',
    nextBestStep: {
      title: 'Test your Biology Foundations or explore INSPIRE MANAK',
      description:
        'You already aced the Python Basics quiz (5/5)! Next, check the INSPIRE MANAK science grant deadline before December 28.',
      ctaTab: 'opportunities',
      ctaLabel: 'Explore Opportunities',
      whyThis:
        'Chosen from your 4 completed milestones and 5/5 Python score—you are ready for a real student challenge.',
    },
    tasks: [
      {
        id: 'wk2-learn-1',
        category: 'learning',
        title: 'Complete Day 1–3 of Data Analysis 7-Day Plan on Google Colab',
        duration: '35 mins/day',
        resource: 'Google Colab + Kaggle Open Health CSV (Free)',
        whyThis: 'Bridges your Python skills directly into HealthTech data visualization.',
        completed: true,
      },
      {
        id: 'wk2-proj-1',
        category: 'project',
        title: 'Add a GC-content bar chart to your DNA Sequence Explorer README',
        duration: '1.5 hrs',
        resource: 'Matplotlib + GitHub (Free)',
        whyThis: 'Visual charts make your portfolio project stand out immediately.',
        completed: false,
      },
      {
        id: 'wk2-opp-1',
        category: 'opportunity',
        title: 'Draft 1-paragraph idea note for INSPIRE Awards — MANAK',
        duration: '40 mins',
        resource: 'CareerOS Opportunities Tab',
        whyThis: 'Class 10 students can win ₹10,000 prototype grants before deadlines close.',
        completed: false,
      },
    ],
    suggestionForApproval: {
      id: 'prop-judge-wk2',
      title: 'Try a 5-question Mock Interview on your DNA Explorer project',
      detail:
        'Practicing how you explain your project boosts confidence for INSPIRE & ATL pitches.',
      impactArea: 'Interview Readiness',
      whyThis: 'You already have a working project—now learn to pitch it clearly in 60 seconds.',
    },
    suggestionStatus: null,
  },
  weeklyProgressNotes: [
    {
      week: 1,
      note: 'Finished Python loops and uploaded my DNA GC-content calculator to GitHub!',
      date: '2026-12-01T10:00:00.000Z',
    },
  ],
  savedOpportunities: [
    {
      id: 'opp-inspire-manak',
      category: 'Scholarship',
      title: 'INSPIRE Awards — MANAK (Science & Tech Innovation Grant)',
      organizer: 'Department of Science & Technology (DST), Govt. of India',
      deadline: '2026-12-28',
      sourceUrl: 'https://www.inspireawards-dst.gov.in/',
    },
  ],
  applications: [
    {
      id: 'app-inspire-26',
      company: 'DST Govt. of India',
      role: 'INSPIRE MANAK Innovation Fellow',
      status: 'saved',
      deadline: '2026-12-28',
      notes: 'Draft 1-paragraph DNA Explorer project idea note before submission.',
    },
    {
      id: 'app-atl-27',
      company: 'Atal Innovation Mission',
      role: 'ATL Marathon HealthTech Team Entry',
      status: 'applied',
      deadline: '2027-01-20',
      notes: 'Submitted school team synopsis with mentor teacher sign-off.',
    },
  ],
  portfolioChecklistChecked: {},
  resumeReview: {
    overallScore: 78,
    headlineSuggestion: 'Ananya | Class 10 STEM Explorer • Biology + Python for HealthTech',
    linkedinAboutSuggestion:
      'I am Ananya, a Class 10 student in Hyderabad combining NCERT Biology with Python coding to build practical healthcare projects. I recently shipped a DNA GC-content explorer on GitHub and am preparing an entry for the INSPIRE Awards — MANAK grant.',
    strengths: [
      'Rare combination of NCERT Biology strength and hands-on Python scripting.',
      'Published an early DNA GC-content project on GitHub right after Class 10.',
      'Scored 5/5 on foundational Python checks.',
    ],
    gaps: [
      'Add screenshots of your DNA chart inside the GitHub README.',
      'Include your INSPIRE MANAK or school science fair participation once submitted.',
    ],
    tailoredSuggestions: [
      {
        area: 'GitHub Portfolio Pin',
        suggestion:
          'Pin your DNA Sequence Explorer repo with a 2-sentence problem & result summary.',
        whyThis: 'Makes mentors and hackathon teammates trust your builder skills immediately.',
      },
      {
        area: 'Subject Roadmap Note',
        suggestion: 'Highlight PCMB / BiPC + Python self-study in your student bio.',
        whyThis: 'Signals readiness for interdisciplinary programs like IISER & Bioengineering.',
      },
      {
        area: 'Impact Metrics',
        suggestion: 'Mention how many sample genes your Python script tested.',
        whyThis: 'Specific numbers make school projects sound authentic and rigorous.',
      },
    ],
    whyThisExplanation:
      'Pre-loaded Judge Mode profile review for Ananya (Class 10, Biology + Coding).',
  },
};
