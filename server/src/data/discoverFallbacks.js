import { FALLBACK_QUESTIONS } from './discoverQuestionsBank.js';
import { MAX_ONBOARDING_QUESTIONS } from '../config/constants.js';

export function getFallbackQuestion(profile, qaHistory) {
  const qNum = Math.min(MAX_ONBOARDING_QUESTIONS, (qaHistory?.length || 0) + 1);
  const lang = profile?.language || 'English';
  const stage = profile?.stage === 'college' ? 'college' : 'class10';

  const langBank = FALLBACK_QUESTIONS[lang] || FALLBACK_QUESTIONS.English;
  const stageBank = langBank[stage] || FALLBACK_QUESTIONS.English[stage];
  const item = stageBank[qNum - 1] || stageBank[0];

  const prev = qaHistory?.[qaHistory.length - 1];
  let extractedSignal = '';
  if (prev?.answer) {
    if (lang === 'Hindi') {
      extractedSignal = `नोट किया: "${prev.answer.slice(0, 60)}" — आगे के सवाल इसके अनुसार सेट हैं।`;
    } else if (lang === 'Telugu') {
      extractedSignal = `గమనించాము: "${prev.answer.slice(0, 60)}" — తదుపరి ప్రశ్న దీనికి అనుగుణంగా ఉంది.`;
    } else {
      extractedSignal = `Noted "${prev.answer.slice(0, 60)}" — tailoring your next question.`;
    }
  }

  return {
    questionNumber: qNum,
    question: item.question,
    helperTip: item.helperTip,
    placeholder: item.placeholder,
    quickOptions: item.quickOptions,
    extractedSignal,
  };
}

export function getFallbackPaths(profile, qaHistory) {
  const combined = (qaHistory || [])
    .map((q) => q.answer)
    .join(' ')
    .toLowerCase();
  const isCollege = profile?.stage === 'college';
  const lang = profile?.language || 'English';

  const likesBio = /bio|health|med|neet|bipc|doctor|life/.test(combined);
  const likesCode = /code|coding|python|software|ai|app|cs|mpc|tech|computer/.test(combined);
  const likesCommerce = /busi|econ|fin|mec|cec|commerce|startup|market|bank/.test(combined);
  const likesDesign = /art|design|draw|video|creat|write|media/.test(combined);

  // Build smart, interest-aware Indian career paths
  const paths = [];

  if (likesBio && likesCode) {
    paths.push({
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
      streamGuidance: isCollege
        ? {
            recommendedStream:
              'B.Tech Biotechnology / CSE + Bioinformatics Minor or M.Sc Bioinformatics',
            subjectsToFocus: ['Python & Data Science', 'Molecular Biology', 'Biostatistics'],
            entranceExams: ['GATE (BT/CS)', 'GAT-B', 'JAM Biotechnology'],
            studyNotes:
              'Use free NPTEL Bioinformatics & Rosalind.info coding challenges alongside your degree.',
          }
        : {
            recommendedStream: 'BiPC with Maths (PCMB) or MPC + Biology self-study (Class 11–12)',
            subjectsToFocus: ['Biology', 'Mathematics', 'Computer Science / Python'],
            entranceExams: ['IISER IAT', 'CUET UG', 'VITEEE (Bioengineering)', 'EAMCET'],
            studyNotes:
              'Keeping both Biology & Maths in Class 11-12 keeps engineering, biotech, AND research doors open.',
          },
      starterSkills: ['Python Basics', 'Biology Foundations', 'Data Analysis', 'Git & GitHub'],
      whyThisExplanation:
        'Recommended because your answers highlighted strong curiosity in both Biology/Healthcare and Coding/Problem-solving.',
    });
  }

  if (likesCode || (!likesBio && !likesCommerce && !likesDesign)) {
    paths.push({
      id: 'applied-ai-software',
      title: 'Full-Stack & Applied AI Developer',
      tagline: 'Build web apps and practical AI tools used by millions in India',
      matchPercent: likesBio && likesCode ? 88 : 94,
      whyFitsYou:
        'Your curiosity for building things, puzzles, and tech tools makes software engineering + AI a natural, high-growth fit.',
      futureScope:
        'India’s digital public infrastructure (UPI, ONDC, AI startups) creates strong demand for builders who ship real apps.',
      salaryRangeIndia: '₹5–12 LPA starting; ₹18–40+ LPA as a senior builder',
      emergingAlternative: 'AI Product Builder or Indie SaaS Maker',
      streamGuidance: isCollege
        ? {
            recommendedStream: 'B.Tech / BCA / B.Sc CS with strong GitHub project portfolio',
            subjectsToFocus: ['JavaScript/React', 'Python & APIs', 'Problem Solving (DSA)'],
            entranceExams: ['GATE CS (optional for M.Tech)', 'NIMCET (for MCA)'],
            studyNotes:
              'Focus on shipping 3 real projects, participating in Smart India Hackathon (SIH), and open-source.',
          }
        : {
            recommendedStream: 'MPC (Maths, Physics, Chemistry) or Diploma in Computer Engineering',
            subjectsToFocus: ['Mathematics', 'Computer Science', 'Physics'],
            entranceExams: ['JEE Main', 'TS/AP EAMCET', 'CUET UG', 'BITSAT'],
            studyNotes:
              'Start free with CS50x, freeCodeCamp, and NCERT Maths—no expensive coaching required to start coding.',
          },
      starterSkills: [
        'Python / JavaScript',
        'Problem Solving',
        'Web Basics (HTML/CSS)',
        'Git & GitHub',
      ],
      whyThisExplanation:
        'Selected because your answers show logical thinking, tech curiosity, and a builder mindset.',
    });
  }

  if (likesBio) {
    paths.push({
      id: 'biotech-clinical-research',
      title: 'Biotechnology & Biomedical Innovator',
      tagline: 'Design sustainable diagnostics, vaccines, and medical breakthroughs',
      matchPercent: likesCode ? 86 : 93,
      whyFitsYou:
        'Your passion for biology and helping people through science matches core biomedical and biotech research.',
      futureScope:
        'India is a global vaccine & biopharma hub (Hyderabad Genome Valley, Bengaluru BioCluster) with growing R&D roles.',
      salaryRangeIndia: '₹4.5–9 LPA starting; ₹15–30 LPA in R&D leadership',
      emergingAlternative: 'Synthetic Biology & Climate-Bio Engineer',
      streamGuidance: isCollege
        ? {
            recommendedStream: 'B.Tech Biotech / B.Sc Life Sciences → M.Sc / M.Tech / PhD',
            subjectsToFocus: ['Genetics', 'Microbiology', 'Lab Techniques & R/Python'],
            entranceExams: ['GAT-B', 'IIT JAM', 'CSIR-NET'],
            studyNotes: 'Apply for summer research fellowships at IISc, IITs, or CSIR labs.',
          }
        : {
            recommendedStream: 'BiPC (Biology, Physics, Chemistry)',
            subjectsToFocus: ['Biology (NCERT mastery)', 'Chemistry', 'Scientific Reading'],
            entranceExams: ['NEET UG', 'IISER IAT', 'CUET UG', 'EAMCET (BiPC)'],
            studyNotes:
              'NCERT Class 11-12 Biology is the gold standard; explore free Khan Academy & Diksha videos.',
          },
      starterSkills: [
        'Cell & Molecular Bio',
        'Scientific Research',
        'Data Literacy',
        'Lab Documentation',
      ],
      whyThisExplanation:
        'Matched to your interest in Biology, healthcare impact, and scientific exploration.',
    });
  }

  if (likesCommerce || paths.length < 3) {
    paths.push({
      id: 'fintech-product-analyst',
      title: 'FinTech & Data Product Analyst',
      tagline: 'Turn business data and user behavior into smart digital products',
      matchPercent: likesCommerce ? 92 : 81,
      whyFitsYou:
        'Combining analytical thinking with real-world business and communication lets you shape products without pure coding alone.',
      futureScope:
        'Explosive growth across Indian fintech, e-commerce, and SaaS teams looking for young product-minded analysts.',
      salaryRangeIndia: '₹5–10 LPA starting; ₹18–35 LPA as Product Manager',
      emergingAlternative: 'AI Business Automation Specialist',
      streamGuidance: isCollege
        ? {
            recommendedStream: 'BBA / B.Com (Hons) / B.Tech + Business Analytics',
            subjectsToFocus: ['SQL & Spreadsheets', 'Statistics', 'Product Thinking'],
            entranceExams: ['CAT / XAT (optional MBA)', 'CUET PG'],
            studyNotes:
              'Build case studies dissecting Indian apps (UPI, Zepto, Zerodha) and learn SQL free online.',
          }
        : {
            recommendedStream: 'MEC (Maths, Economics, Commerce) or CEC',
            subjectsToFocus: ['Mathematics / Applied Maths', 'Economics', 'Accountancy'],
            entranceExams: ['CUET UG', 'IPMAT (IIM Integrated)', 'CA Foundation'],
            studyNotes:
              'Applied Maths + Economics gives huge flexibility for Economics, Finance, and Tech-Business degrees.',
          },
      starterSkills: ['Excel & Data Sense', 'Communication', 'SQL Basics', 'Product Case Studies'],
      whyThisExplanation:
        'Included as a high-flexibility path bridging analytical thinking, business impact, and modern digital tools.',
    });
  }

  if (likesDesign || paths.length < 3) {
    paths.push({
      id: 'ux-product-design',
      title: 'UI/UX & Interactive Product Designer',
      tagline: 'Design easy, accessible apps and experiences for Bharat users',
      matchPercent: likesDesign ? 92 : 78,
      whyFitsYou:
        'Blending empathy for people with visual creativity helps turn complex technology into friendly tools.',
      futureScope:
        'Every tech, health, and education company in India needs designers who understand multilingual mobile-first users.',
      salaryRangeIndia: '₹4.5–9 LPA starting; ₹16–32 LPA as Senior Product Designer',
      emergingAlternative: 'AI-Assisted Conversational & Voice UX Designer',
      streamGuidance: isCollege
        ? {
            recommendedStream: 'Any Degree + Design Portfolio (or M.Des via CEED)',
            subjectsToFocus: ['Figma', 'User Research', 'Design Systems'],
            entranceExams: ['CEED (for IIT M.Des)', 'NID DAT'],
            studyNotes: 'Redesign 3 real Indian civic/student apps on Behance/Figma to stand out.',
          }
        : {
            recommendedStream: 'Any Stream (MPC / MEC / Humanities) + Design Prep',
            subjectsToFocus: ['Visual Sketching', 'Logical Thinking', 'Communication'],
            entranceExams: ['UCEED (IIT B.Des)', 'NID DAT', 'CUET UG'],
            studyNotes:
              'UCEED accepts students from ANY Class 12 stream—start practicing spatial puzzles and user empathy.',
          },
      starterSkills: ['Figma Basics', 'User Empathy', 'Wireframing', 'Storytelling'],
      whyThisExplanation:
        'Added to give you a creative, human-centered career option that welcomes any Class 11–12 stream.',
    });
  }

  const finalPaths = paths.slice(0, 3);

  const summaryByLang = {
    English: `Based on your answers (${isCollege ? 'College Student' : 'Class 10 Student'}), you show curiosity for practical problem-solving and future-ready fields.`,
    Hindi: `आपके उत्तरों (${isCollege ? 'कॉलेज छात्र' : 'कक्षा 10 छात्र'}) के आधार पर, आपमें नई चीज़ें सीखने और प्रैक्टिकल समस्याएँ सुलझाने की अच्छी क्षमता दिखती है।`,
    Telugu: `మీ సమాధానాల ఆధారంగా (${isCollege ? 'కాలేజీ విద్యార్థి' : '10వ తరగతి విద్యార్థి'}), మీలో సమస్యలను పరిష్కరించే ఆసక్తి మరియు భవిష్యత్తుకు సిద్ధమైన ఆలోచన కనిపిస్తోంది.`,
  };

  return {
    studentSummary: summaryByLang[lang] || summaryByLang.English,
    detectedInterests: [
      likesBio ? 'Biology & Healthcare' : null,
      likesCode ? 'Coding & Technology' : null,
      likesCommerce ? 'Business & Finance' : null,
      likesDesign ? 'Design & Creativity' : null,
      'Problem Solving',
    ].filter(Boolean),
    detectedStrengths: ['Curiosity', 'Structured Thinking', 'Self-Driven Learning'],
    paths: finalPaths,
  };
}
