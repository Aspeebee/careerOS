import { formatProfileContext, runStructuredAgent } from '../config/gemini.js';

const LEARN_SYSTEM_INSTRUCTION = `You are the Learn Agent inside CareerOS, a practical skill mentor for students in India.
Rules:
1. Respond ENTIRELY in the student's selected language (English, Hindi, or Telugu).
2. Recommend ONLY free, accessible Indian & global learning resources (NPTEL, SWAYAM, NCERT, Diksha, Khan Academy, freeCodeCamp, CS50, Google Colab, Kaggle, Figma Free).
3. Keep instructions clear and encouraging for a 15-year-old or college beginner.
4. Return ONLY valid JSON matching the requested schema.`;

const SEVEN_DAY_SCHEMA = {
  type: 'object',
  properties: {
    skillName: { type: 'string' },
    whyThisExplanation: { type: 'string' },
    sevenDayPlan: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'integer' },
          topic: { type: 'string' },
          activity: { type: 'string' },
          duration: { type: 'string' },
          freeResource: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: ['day', 'topic', 'activity', 'duration', 'freeResource', 'whyThis'],
      },
    },
  },
  required: ['skillName', 'whyThisExplanation', 'sevenDayPlan'],
};

const QUIZ_SCHEMA = {
  type: 'object',
  properties: {
    skillName: { type: 'string' },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctIndex: { type: 'integer' },
          explanation: { type: 'string' },
        },
        required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
      },
    },
  },
  required: ['skillName', 'questions'],
};

const PROJECTS_SCHEMA = {
  type: 'object',
  properties: {
    whyThisExplanation: { type: 'string' },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          difficulty: { type: 'string' },
          summary: { type: 'string' },
          techStack: { type: 'array', items: { type: 'string' } },
          steps: { type: 'array', items: { type: 'string' } },
          readmeOutline: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: [
          'id',
          'title',
          'difficulty',
          'summary',
          'techStack',
          'steps',
          'readmeOutline',
          'whyThis',
        ],
      },
    },
  },
  required: ['whyThisExplanation', 'projects'],
};

function getFallbackSevenDayPlan(profile, skillName) {
  const targetSkill = skillName || profile?.skills?.[0]?.name || 'Python Basics';
  const pathTitle = profile?.chosenPath?.title || 'your career path';

  return {
    skillName: targetSkill,
    whyThisExplanation: `Closing your gap in "${targetSkill}" directly accelerates your progress in ${pathTitle}.`,
    sevenDayPlan: [
      {
        day: 1,
        topic: `What is ${targetSkill} & why it matters`,
        activity: 'Watch a 20-min beginner overview and write 5 key notes in your own words.',
        duration: '30 mins',
        freeResource: 'freeCodeCamp / Khan Academy / NPTEL Intro Video',
        whyThis: 'Seeing the big picture first stops confusion later.',
      },
      {
        day: 2,
        topic: 'Core Building Blocks',
        activity: `Practice 5 simple hands-on examples in ${targetSkill}.`,
        duration: '35 mins',
        freeResource: 'Google Colab / W3Schools Interactive Try-it',
        whyThis: 'Active typing/doing builds memory 3x faster than reading.',
      },
      {
        day: 3,
        topic: 'Guided Mini-Exercise',
        activity: 'Follow a beginner tutorial and modify 2 things yourself to test what changes.',
        duration: '40 mins',
        freeResource: 'CS50 / SWAYAM Practice Sheet',
        whyThis: 'Experimenting teaches debugging and confidence.',
      },
      {
        day: 4,
        topic: 'Real Indian Context Example',
        activity: `Apply ${targetSkill} to a tiny real-world example related to ${pathTitle}.`,
        duration: '40 mins',
        freeResource: 'Kaggle Open Datasets / NCERT Case Study',
        whyThis: 'Connecting skills to real problems keeps motivation high.',
      },
      {
        day: 5,
        topic: 'Mistake Review & Quick Recall',
        activity: 'Re-try Day 2–4 exercises without looking at notes.',
        duration: '30 mins',
        freeResource: 'Self-check Flashcards',
        whyThis: 'Active recall locks concepts into long-term memory.',
      },
      {
        day: 6,
        topic: 'Mini Weekend Build',
        activity: `Build a small 1-file demo showcasing ${targetSkill} and push/save it.`,
        duration: '45 mins',
        freeResource: 'GitHub Free / Replit',
        whyThis: 'Creates visible proof of your learning week.',
      },
      {
        day: 7,
        topic: '5-Question Quiz & Reflection',
        activity: 'Take the CareerOS 5-question skill quiz and note what to explore next week.',
        duration: '20 mins',
        freeResource: 'CareerOS Skill Quiz',
        whyThis: 'Measures growth and automatically updates your Skill-Gap chart.',
      },
    ],
  };
}

function getFallbackQuiz(profile, skillName) {
  const s = skillName || profile?.skills?.[0]?.name || 'Python Basics';
  const isBio = /bio|cell|gen|life/i.test(s);
  const isData = /data|sql|analy|excel/i.test(s);
  const isGit = /git|github/i.test(s);
  const isDesign = /figma|ux|design/i.test(s);

  if (isBio) {
    return {
      skillName: s,
      questions: [
        {
          id: 'q1',
          question: 'Which molecule stores hereditary genetic instructions in most living organisms?',
          options: ['Glucose', 'DNA', 'Hemoglobin', 'Lipid'],
          correctIndex: 1,
          explanation: 'DNA (deoxyribonucleic acid) carries genetic instructions across generations.',
        },
        {
          id: 'q2',
          question: 'In bioinformatics, what do the letters A, T, G, C represent?',
          options: [
            'Amino acids',
            'Nucleotide bases in DNA',
            'Blood group types',
            'Cell organelles',
          ],
          correctIndex: 1,
          explanation: 'Adenine, Thymine, Guanine, and Cytosine are the 4 DNA nucleotide bases.',
        },
        {
          id: 'q3',
          question: 'Which organelle is primarily responsible for producing ATP energy in cells?',
          options: ['Ribosome', 'Golgi body', 'Mitochondria', 'Lysosome'],
          correctIndex: 2,
          explanation: 'Mitochondria generate most of the cell’s supply of ATP.',
        },
        {
          id: 'q4',
          question: 'Why do computational biologists use Python or R on DNA sequences?',
          options: [
            'To replace microscopes completely',
            'To compare millions of sequences quickly and find patterns',
            'To increase cell growth physically',
            'Only for drawing 3D animations',
          ],
          correctIndex: 1,
          explanation: 'Algorithms can search and align millions of base pairs in seconds.',
        },
        {
          id: 'q5',
          question: 'Which Indian portal offers free NCERT Biology textbooks & video lessons?',
          options: ['Diksha / ePathshala', 'IRCTC', 'UPI', 'FASTag'],
          correctIndex: 0,
          explanation: 'DIKSHA and ePathshala provide free official NCERT textbooks and lessons.',
        },
      ],
    };
  }

  if (isData) {
    return {
      skillName: s,
      questions: [
        {
          id: 'q1',
          question: 'What is the very first step before visualizing or modeling a dataset?',
          options: [
            'Deleting random rows',
            'Checking for missing values, duplicates, and data types',
            'Choosing chart colors first',
            'Uploading it publicly immediately',
          ],
          correctIndex: 1,
          explanation: 'Data cleaning prevents misleading charts and wrong conclusions.',
        },
        {
          id: 'q2',
          question: 'Which chart best compares a student’s current vs target skill levels?',
          options: ['Grouped Bar / Radar Chart', 'Pie Chart only', 'Single number', 'Map'],
          correctIndex: 0,
          explanation: 'Grouped bar or radar charts compare multiple categories side by side clearly.',
        },
        {
          id: 'q3',
          question: 'What does CSV stand for in data tables?',
          options: [
            'Code Style Variable',
            'Comma-Separated Values',
            'Central Server View',
            'Calculated Sheet Value',
          ],
          correctIndex: 1,
          explanation: 'CSV files store tabular data separated by commas.',
        },
        {
          id: 'q4',
          question: 'If 4 scores are [60, 70, 80, 100], what is the average (mean)?',
          options: ['75', '77.5', '80', '82.5'],
          correctIndex: 1,
          explanation: '(60 + 70 + 80 + 100) / 4 = 310 / 4 = 77.5.',
        },
        {
          id: 'q5',
          question: 'Which free Google tool lets students run Python data notebooks in a browser?',
          options: ['Google Colab', 'Google Maps', 'Google Contacts', 'Google Photos'],
          correctIndex: 0,
          explanation: 'Google Colab runs Python/Pandas notebooks free in the cloud with zero setup.',
        },
      ],
    };
  }

  if (isGit) {
    return {
      skillName: s,
      questions: [
        {
          id: 'q1',
          question: 'Why do developers & students use Git?',
          options: [
            'To speed up Wi-Fi',
            'To track code changes and collaborate safely',
            'To compile C++ faster',
            'To design logos',
          ],
          correctIndex: 1,
          explanation: 'Git is version control—it saves snapshots (commits) so you never lose working code.',
        },
        {
          id: 'q2',
          question: 'What is the purpose of a README.md file in a GitHub repository?',
          options: [
            'It stores passwords',
            'It explains what the project does, how to run it, and what you learned',
            'It replaces all source code',
            'It deletes old commits',
          ],
          correctIndex: 1,
          explanation: 'A clear README makes recruiters and judges understand your project in 30 seconds.',
        },
        {
          id: 'q3',
          question: 'Which Git command saves staged changes into your local history?',
          options: ['git push', 'git commit -m "..."', 'git delete', 'git clone'],
          correctIndex: 1,
          explanation: 'git commit records a snapshot of staged changes with a message.',
        },
        {
          id: 'q4',
          question: 'What should NEVER be committed to a public GitHub repo?',
          options: ['README.md', 'package.json', 'API keys & .env secrets', 'CSS files'],
          correctIndex: 2,
          explanation: 'Always put .env in .gitignore so private API keys are never exposed.',
        },
        {
          id: 'q5',
          question: 'What does creating a "branch" let you do safely?',
          options: [
            'Test a new feature without breaking the main working code',
            'Erase the whole repository',
            'Turn off Node.js',
            'Rename your laptop',
          ],
          correctIndex: 0,
          explanation: 'Branches isolate new features until they are tested and ready to merge.',
        },
      ],
    };
  }

  if (isDesign) {
    return {
      skillName: s,
      questions: [
        {
          id: 'q1',
          question: 'What should a UI/UX designer understand BEFORE opening Figma?',
          options: [
            'Who the user is and what problem they struggle with',
            'Only gradient colors',
            'How many animations to add',
            'Database indexing',
          ],
          correctIndex: 0,
          explanation: 'Great UX starts with user empathy and clarity.',
        },
        {
          id: 'q2',
          question: 'What is a wireframe?',
          options: [
            'A low-fidelity layout sketch showing structure before colors',
            'A hardware cable',
            'A backend server log',
            'A paid font pack',
          ],
          correctIndex: 0,
          explanation: 'Wireframes let you test layout and flow quickly.',
        },
        {
          id: 'q3',
          question: 'Why is high text-to-background contrast important?',
          options: [
            'It makes apps readable for everyone including outdoors on mobile',
            'It increases file size',
            'It hides buttons',
            'It removes navigation',
          ],
          correctIndex: 0,
          explanation: 'Accessible contrast ensures all users can read easily.',
        },
        {
          id: 'q4',
          question: 'What does "mobile-first" design mean?',
          options: [
            'Designing cleanly for small phone screens first, then scaling up',
            'Blocking laptop users',
            'Using tiny 8px fonts',
            'Removing all buttons',
          ],
          correctIndex: 0,
          explanation: 'Most Indian students access apps on phones first.',
        },
        {
          id: 'q5',
          question: 'Which free design exam opens IIT B.Des admissions after Class 12?',
          options: ['UCEED', 'NEET', 'CLAT', 'CA Foundation'],
          correctIndex: 0,
          explanation: 'UCEED is conducted by IIT Bombay for B.Des admissions.',
        },
      ],
    };
  }

  // Default: Coding / Python / Problem Solving
  return {
    skillName: s,
    questions: [
      {
        id: 'q1',
        question: 'In Python, what does len("CareerOS") return?',
        options: ['7', '8', '9', 'Error'],
        correctIndex: 1,
        explanation: '"CareerOS" has 8 characters, so len() returns 8.',
      },
      {
        id: 'q2',
        question: 'Which data structure stores items in key-value pairs (like a student profile)?',
        options: ['Dictionary / Object', 'Boolean', 'Integer', 'Float'],
        correctIndex: 0,
        explanation: 'Dictionaries (Python) / Objects (JS) map keys like "name" to values.',
      },
      {
        id: 'q3',
        question: 'Why do we write reusable functions in code?',
        options: [
          'To make files longer',
          'To avoid repeating logic and make bugs easier to fix',
          'To slow down execution',
          'To hide errors silently',
        ],
        correctIndex: 1,
        explanation: 'Functions keep code clean, modular, and easy to test.',
      },
      {
        id: 'q4',
        question: 'What happens when a loop condition never becomes False?',
        options: [
          'The code deletes itself',
          'An infinite loop occurs',
          'Python converts it to JSON',
          'It runs backwards',
        ],
        correctIndex: 1,
        explanation: 'Always make sure loops move toward a stopping condition.',
      },
      {
        id: 'q5',
        question: 'Which habit makes beginner coders improve fastest?',
        options: [
          'Memorizing 500 lines without running code',
          'Building small projects, reading error messages, and testing step by step',
          'Waiting until final year of college',
          'Skipping fundamentals',
        ],
        correctIndex: 1,
        explanation: 'Debugging small real programs builds true problem-solving skill.',
      },
    ],
  };
}

function getFallbackProjects(profile) {
  const pathTitle = profile?.chosenPath?.title || 'Applied Tech Explorer';
  const isBio = /bio|health|med/i.test(pathTitle);
  const isCollege = profile?.stage === 'college';

  if (isBio) {
    return {
      whyThisExplanation: `Matched to your current skill levels and ${pathTitle} goal so each build adds real portfolio proof.`,
      projects: [
        {
          id: 'proj-dna-analyzer',
          title: 'DNA Sequence & GC-Content Explorer',
          difficulty: 'Beginner',
          summary:
            'A simple Python + web/Colab tool that reads a DNA string (A, T, G, C), computes GC%, finds complementary strands, and visualizes base counts.',
          techStack: ['Python', 'Google Colab', 'Matplotlib', 'GitHub'],
          steps: [
            'Create a Python function that validates a DNA sequence (A, T, G, C).',
            'Calculate percentage of G and C bases and generate the complementary strand.',
            'Plot a bar chart of base counts using Matplotlib.',
            'Test with 3 sample genes from NCBI FASTA examples.',
            'Upload the notebook & README.md to your GitHub profile.',
          ],
          readmeOutline: `# DNA Sequence & GC-Content Explorer\n\n## Problem\nStudents learning biology & coding rarely see how simple Python scripts analyze real genetic sequences.\n\n## Features\n- Validates DNA strings and computes GC-content %\n- Generates complementary DNA strands\n- Plots nucleotide distribution chart\n\n## Tech Stack\nPython, Google Colab, Matplotlib\n\n## How to Run\n1. Open \`dna_explorer.ipynb\` in Google Colab\n2. Paste any FASTA/DNA string and run all cells\n\n## What I Learned\nString parsing, biological base-pairing rules, and data visualization.`,
          whyThis: 'Connects Class 10/11 Biology directly to Python without needing complex math.',
        },
        {
          id: 'proj-symptom-tracker',
          title: 'Rural & Student First-Aid / Health Myth Buster',
          difficulty: isCollege ? 'Intermediate' : 'Beginner',
          summary:
            'A multilingual quick-reference web card app debunking common student health myths using verified WHO/ICMR facts.',
          techStack: ['HTML/CSS/JS', 'React or Vanilla JS', 'JSON Dataset', 'GitHub Pages'],
          steps: [
            'Collect 15 verified student health/nutrition facts from ICMR/WHO PDFs.',
            'Structure them in a clean JSON file with English + Hindi/Telugu labels.',
            'Build a searchable quiz/flashcard UI with mobile-first cards.',
            'Add a clear medical disclaimer banner at the bottom.',
            'Deploy free on GitHub Pages and share with classmates for feedback.',
          ],
          readmeOutline: `# Student Health Myth Buster\n\n## Overview\nA lightweight educational web app sharing verified nutrition & hygiene facts for Indian students.\n\n## Tech Stack\nReact / HTML5, Tailwind CSS, JSON\n\n## Disclaimer\nEducational only—always consult a qualified doctor for medical care.\n\n## Future Scope\nAdd voice read-aloud and offline PWA support.`,
          whyThis: 'Shows social impact, research accuracy, and multilingual UX awareness.',
        },
        {
          id: 'proj-health-data',
          title: 'Indian Air Quality & Wellness Data Dashboard',
          difficulty: 'Intermediate',
          summary:
            'Analyze open Indian city AQI datasets in Python to spot seasonal trends and respiratory health tips.',
          techStack: ['Python', 'Pandas', 'Plotly / Chart.js', 'Open Gov Data (data.gov.in)'],
          steps: [
            'Download a public city AQI CSV from Kaggle or data.gov.in.',
            'Clean missing values with Pandas and group by month/city.',
            'Generate 3 visual charts highlighting peak pollution months.',
            'Write 3 actionable student wellness insights below each chart.',
            'Publish notebook + summary screenshots in GitHub README.',
          ],
          readmeOutline: `# Indian Air Quality & Wellness Analyzer\n\n## Goal\nExplore how seasonal AQI changes across Indian cities using open public datasets.\n\n## Stack\nPython, Pandas, Matplotlib / Google Colab\n\n## Key Insights\n- Monthly AQI comparisons\n- Actionable outdoor-exercise safety thresholds`,
          whyThis: 'Great bridge into HealthTech data science and hackathon problem statements.',
        },
      ],
    };
  }

  return {
    whyThisExplanation: `Tailored to your current skills and ${pathTitle} path—ordered from starter build to portfolio centerpiece.`,
    projects: [
      {
        id: 'proj-study-timer',
        title: 'Smart Exam & Focus Pomodoro Planner',
        difficulty: 'Beginner',
        summary:
          'A distraction-free study timer tailored for NCERT/board & entrance prep with subject tracking.',
        techStack: ['HTML/CSS', 'JavaScript', 'localStorage', 'GitHub Pages'],
        steps: [
          'Build a clean 25-min study / 5-min break timer UI.',
          'Let students tag sessions by subject (Maths, Physics, Biology, Coding).',
          'Save daily completed minutes in localStorage.',
          'Show a simple weekly progress bar.',
          'Deploy free on GitHub Pages with a crisp README.',
        ],
        readmeOutline: `# Smart Study & Exam Planner\n\n## Why I Built This\nHelps Class 10–12 and college students track focused daily study blocks without distractions.\n\n## Tech Stack\nHTML, Tailwind CSS, JavaScript, localStorage\n\n## Setup\nOpen \`index.html\` or visit the live GitHub Pages link.`,
        whyThis: 'Fast to ship in 1 weekend and immediately useful in your own daily study.',
      },
      {
        id: 'proj-career-tracker',
        title: 'Local Bus / Campus Utility Finder',
        difficulty: isCollege ? 'Intermediate' : 'Beginner',
        summary:
          'A searchable directory solving one real local pain point (student scholarships, library timings, or local transit routes).',
        techStack: ['React', 'Tailwind CSS', 'JSON API', 'Vite'],
        steps: [
          'Interview 5 classmates to pick one annoying campus/school info gap.',
          'Create a structured JSON dataset of 20+ entries.',
          'Add instant search and category filters.',
          'Test on a mobile phone screen for tap comfort.',
          'Publish code + screenshots to GitHub.',
        ],
        readmeOutline: `# Student Utility Finder\n\n## Problem\nImportant local student resources are scattered across PDFs and chat groups.\n\n## Solution\nFast, searchable mobile-first directory built with React + JSON.`,
        whyThis: 'Demonstrates user empathy and practical product engineering.',
      },
      {
        id: 'proj-ai-summarizer',
        title: 'NCERT / Lecture Notes Quiz Generator',
        difficulty: 'Intermediate',
        summary:
          'Paste a textbook paragraph and generate 5 active-recall flashcards + practice questions via Gemini API.',
        techStack: ['Node.js', 'Express', 'React', '@google/genai'],
        steps: [
          'Set up a tiny Express backend keeping GEMINI_API_KEY in .env.',
          'Create a structured JSON schema for 5 flashcards.',
          'Build a React form to paste notes and flip flashcards.',
          'Add score tracking so students repeat missed cards.',
          'Document architecture & env setup in README.md.',
        ],
        readmeOutline: `# AI Notes-to-Quiz Study Helper\n\n## Architecture\nReact frontend -> Node/Express proxy -> Gemini Flash structured JSON.\n\n## Security\nAPI key stays server-side via \`.env\`.`,
        whyThis: 'Directly showcases full-stack AI engineering skills for hackathons and internships.',
      },
    ],
  };
}

export async function runLearnPlan(profile, skillName) {
  const prompt = `${formatProfileContext(profile)}

Create a practical 7-day learning plan in ${profile?.language || 'English'} for skill: "${
    skillName || profile?.skills?.[0]?.name || 'Python Basics'
  }".
Every day must include topic, activity, duration (20-45 mins), a FREE India-accessible resource, and whyThis.`;

  return runStructuredAgent({
    agentName: 'Learn Agent',
    systemInstruction: LEARN_SYSTEM_INSTRUCTION,
    prompt,
    schema: SEVEN_DAY_SCHEMA,
    fallbackFactory: () => getFallbackSevenDayPlan(profile, skillName),
  });
}

export async function runLearnQuiz(profile, skillName) {
  const prompt = `${formatProfileContext(profile)}

Create a 5-question multiple-choice quiz in ${profile?.language || 'English'} to test the student's practical understanding of "${
    skillName || profile?.skills?.[0]?.name || 'Python Basics'
  }" at a ${profile?.stage === 'college' ? 'college beginner/intermediate' : 'Class 10–11'} level.
Each question must have 4 options, correctIndex (0-3), and a friendly explanation.`;

  return runStructuredAgent({
    agentName: 'Learn Agent',
    systemInstruction: LEARN_SYSTEM_INSTRUCTION,
    prompt,
    schema: QUIZ_SCHEMA,
    fallbackFactory: () => getFallbackQuiz(profile, skillName),
  });
}

export async function runLearnProjects(profile) {
  const prompt = `${formatProfileContext(profile)}

Recommend 3 hands-on portfolio projects matched to this student's chosen path, skills, and level in ${
    profile?.language || 'English'
  }.
Each project must have difficulty, summary, techStack, 5 step-by-step build instructions, a complete GitHub README.md markdown outline, and whyThis.`;

  return runStructuredAgent({
    agentName: 'Learn Agent',
    systemInstruction: LEARN_SYSTEM_INSTRUCTION,
    prompt,
    schema: PROJECTS_SCHEMA,
    fallbackFactory: () => getFallbackProjects(profile),
  });
}
