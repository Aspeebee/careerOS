export function getFallbackQuiz(profile, skillName) {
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
          question:
            'Which molecule stores hereditary genetic instructions in most living organisms?',
          options: ['Glucose', 'DNA', 'Hemoglobin', 'Lipid'],
          correctIndex: 1,
          explanation:
            'DNA (deoxyribonucleic acid) carries genetic instructions across generations.',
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
          explanation:
            'Grouped bar or radar charts compare multiple categories side by side clearly.',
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
          explanation:
            'Google Colab runs Python/Pandas notebooks free in the cloud with zero setup.',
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
          explanation:
            'Git is version control—it saves snapshots (commits) so you never lose working code.',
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
          explanation:
            'A clear README makes recruiters and judges understand your project in 30 seconds.',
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
