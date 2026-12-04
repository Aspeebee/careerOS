export function getFallbackProjects(profile) {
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
        whyThis:
          'Directly showcases full-stack AI engineering skills for hackathons and internships.',
      },
    ],
  };
}
