export function getFallbackRoadmap(profile) {
  const pathTitle = profile?.chosenPath?.title || 'Bioinformatics & HealthTech AI Engineer';
  const isCollege = profile?.stage === 'college';
  const lang = profile?.language || 'English';

  const starterSkills = profile?.chosenPath?.starterSkills?.length
    ? profile.chosenPath.starterSkills
    : [
        'Python Programming',
        'Core Domain Foundations',
        'Data Literacy',
        'Git & GitHub',
        'Communication',
      ];

  const coreSkills = starterSkills.slice(0, 5).map((name, idx) => ({
    name,
    currentLevel: idx === 0 ? 2 : 1,
    targetLevel: idx < 3 ? 4 : 3,
    category: idx % 2 === 0 ? 'Technical' : 'Domain & Career',
  }));

  const isBioTech = /bio|health|med/i.test(pathTitle);
  const isFinance = /fin|product|analyst/i.test(pathTitle);
  const isDesign = /design|ux/i.test(pathTitle);

  const overviewByLang = {
    English: `A practical ${isCollege ? 'college-to-career' : 'Class 11–12 & beyond'} action map to grow into ${pathTitle} using free Indian & global resources.`,
    Hindi: `${pathTitle} बनने के लिए मुफ्त भारतीय और ग्लोबल संसाधनों के साथ आपका प्रैक्टिकल रोडमैप।`,
    Telugu: `${pathTitle} గా ఎదగడానికి ఉచిత భారతీయ మరియు గ్లోబల్ వనరులతో కూడిన ప్రాక్టికల్ రోడ్‌మ్యాప్.`,
  };

  if (isBioTech) {
    return {
      pathTitle,
      overview: overviewByLang[lang] || overviewByLang.English,
      whyThisExplanation: `Built specifically for your ${isCollege ? 'college stage' : 'Class 10 transition'} combining Biology curiosity with practical coding & data skills.`,
      shortTerm: [
        {
          id: 'st-1',
          title: isCollege
            ? 'Set up Python + Jupyter & solve 5 Rosalind problems'
            : 'Lock Class 11 subjects (PCMB or BiPC + Python self-study)',
          description: isCollege
            ? 'Install Python/Colab and practice DNA string manipulation exercises.'
            : 'Talk with parents & teachers about keeping Biology + Maths/CS options open.',
          timeframe: 'Week 1–2',
          freeResource: 'Rosalind.info & NCERT Class 11 Biology / CS (free PDF)',
          whyThis: 'Early subject + tool alignment prevents last-minute stream regret.',
        },
        {
          id: 'st-2',
          title: 'Complete Python basics (variables, loops, lists, functions)',
          description: 'Spend 30 mins/day writing small scripts analyzing DNA base counts.',
          timeframe: 'Week 2–4',
          freeResource: 'CS50P / freeCodeCamp Python (YouTube, free)',
          whyThis: 'Python is the #1 language used in both AI and modern biology labs.',
        },
        {
          id: 'st-3',
          title: 'Create your GitHub profile & upload your first script',
          description: 'Publish a simple DNA GC-content calculator with a clean README.',
          timeframe: 'Week 4',
          freeResource: 'GitHub Student / Skills Interactive Course (free)',
          whyThis: 'Proof of work matters for internships, hackathons, and college admissions.',
        },
      ],
      midTerm: [
        {
          id: 'mt-1',
          title: 'Master core foundations via NCERT & Khan Academy',
          description: 'Focus deeply on Genetics, Cell Biology, and Probability/Statistics.',
          timeframe: 'Month 2–4',
          freeResource: 'Khan Academy Biology + Diksha Portal (free)',
          whyThis: 'Strong fundamentals make entrance exams and real projects 10x easier.',
        },
        {
          id: 'mt-2',
          title: 'Build a HealthTech mini-project with open datasets',
          description: 'Analyze a public health or genomics CSV dataset and visualize trends.',
          timeframe: 'Month 4–5',
          freeResource: 'Kaggle Datasets + Google Colab (free GPU/notebooks)',
          whyThis: 'Turns passive textbook reading into a real portfolio artifact.',
        },
        {
          id: 'mt-3',
          title: 'Enter a beginner student hackathon or science challenge',
          description: 'Team up with 2–3 classmates for ATL Tinkerfest, INSPIRE, or SIH Junior.',
          timeframe: 'Month 5–6',
          freeResource: 'ATL / MyGov / Unstop Student Challenges (free)',
          whyThis: 'Teaches teamwork, pitching, and confidence under friendly deadlines.',
        },
      ],
      longTerm: [
        {
          id: 'lt-1',
          title: isCollege
            ? 'Complete a summer research or HealthTech startup internship'
            : 'Prepare strategically for IISER IAT, CUET UG, EAMCET, or NEET/JEE',
          description: isCollege
            ? 'Apply to IIT/IISc summer fellowships or Indian biotech startups.'
            : 'Practice weekly mock tests using past papers without burning out.',
          timeframe: 'Year 1–2',
          freeResource: 'NTA Abhyas App & IISER/IIT Official Past Papers (free)',
          whyThis: 'Opens admission to India’s top interdisciplinary science & tech institutes.',
        },
        {
          id: 'lt-2',
          title: 'Earn an NPTEL / SWAYAM Bioinformatics certification',
          description: 'Finish an 8-week IIT-taught course on Computational Biology.',
          timeframe: 'Year 2',
          freeResource: 'NPTEL / SWAYAM (free video lectures; low fee only for exam)',
          whyThis: 'Recognized across Indian universities and resumes.',
        },
        {
          id: 'lt-3',
          title: 'Ship a capstone project & apply for research/job roles',
          description: 'Publish an AI-assisted health or genomics tool on GitHub with demo video.',
          timeframe: 'Year 2–3',
          freeResource: 'Hugging Face Spaces & GitHub Pages (free hosting)',
          whyThis: 'Directly demonstrates readiness for internships and first jobs.',
        },
      ],
      certifications: [
        {
          name: 'Bioinformatics: Algorithms & Applications',
          provider: 'NPTEL (IIT Madras / SWAYAM)',
          cost: 'Free to learn (₹1,000 optional exam)',
          whyUseful: 'Respected across Indian colleges and biotech labs.',
        },
        {
          name: 'CS50’s Introduction to Programming with Python',
          provider: 'HarvardX (OpenCourseWare)',
          cost: 'Free',
          whyUseful: 'Builds rock-solid coding confidence from scratch.',
        },
        {
          name: 'Data Analysis with Python',
          provider: 'freeCodeCamp',
          cost: 'Free certificate',
          whyUseful: 'Teaches Pandas, NumPy, and data visualization with real projects.',
        },
      ],
      coreSkills,
      alternativePathways: [
        {
          title: 'Biomedical Data Scientist / Clinical AI Specialist',
          streamOrDegree: isCollege
            ? 'B.Tech CSE / Data Science + Healthcare projects'
            : 'MPC (Maths-Physics-Chem) → B.Tech CS/AI + HealthTech electives',
          whenToConsider:
            'If you discover you love coding & math slightly more than wet-lab biology.',
          whyThis:
            'Gives you full software engineering flexibility while still working in healthcare.',
        },
        {
          title: 'Biotechnology Research & Genetics Specialist',
          streamOrDegree: isCollege
            ? 'B.Sc / M.Sc Biotechnology → GAT-B / CSIR-NET'
            : 'BiPC → B.Sc / B.Tech Biotechnology or IISER BS-MS',
          whenToConsider:
            'If you prefer lab experiments, genetics, and medical research over daily coding.',
          whyThis: 'Focuses deeply on life sciences without requiring heavy software engineering.',
        },
      ],
    };
  }

  return {
    pathTitle,
    overview: overviewByLang[lang] || overviewByLang.English,
    whyThisExplanation: `Personalized for your ${isCollege ? 'college stage' : 'Class 10 milestone'} and interest profile.`,
    shortTerm: [
      {
        id: 'st-1',
        title: isCollege
          ? `Audit your core ${isFinance ? 'analytics' : isDesign ? 'design' : 'tech'} fundamentals`
          : `Confirm your Class 11–12 stream & subject choices`,
        description: isCollege
          ? 'Pick one core skill and set a 45-minute daily study block.'
          : 'Discuss stream options (MPC / MEC / CEC / Diploma) with parents & teachers.',
        timeframe: 'Week 1–2',
        freeResource: 'NCERT / SWAYAM / freeCodeCamp (free)',
        whyThis: 'Sets a clear foundation so every week builds momentum.',
      },
      {
        id: 'st-2',
        title: 'Learn the #1 starter tool for this career',
        description: isDesign
          ? 'Build 2 simple mobile app wireframes in Figma.'
          : isFinance
            ? 'Practice spreadsheets, formulas, and a mini budget/data sheet.'
            : 'Build 3 small Python/JavaScript scripts from scratch.',
        timeframe: 'Week 2–3',
        freeResource: isDesign
          ? 'Figma Free Education Plan + YouTube'
          : 'freeCodeCamp / Khan Academy',
        whyThis: 'Hands-on practice builds real confidence faster than passive watching.',
      },
      {
        id: 'st-3',
        title: 'Document your first learning win publicly',
        description: 'Save your notes, code, or design case study in GitHub or a portfolio folder.',
        timeframe: 'Week 4',
        freeResource: 'GitHub / Notion Free Plan',
        whyThis: 'Starts your visible proof-of-work early.',
      },
    ],
    midTerm: [
      {
        id: 'mt-1',
        title: 'Build 2 real-world mini projects',
        description: 'Solve a local student or school problem using your new skill.',
        timeframe: 'Month 2–4',
        freeResource: 'Replit / Google Colab / Figma (free)',
        whyThis: 'Projects prove capability far better than marks alone.',
      },
      {
        id: 'mt-2',
        title: 'Join an India-wide student challenge or hackathon',
        description: 'Participate in Smart India Hackathon, Unstop challenges, or ATL.',
        timeframe: 'Month 4–5',
        freeResource: 'Unstop & MyGov Innovate India (free)',
        whyThis: 'Connects you with peers and teaches rapid problem-solving.',
      },
      {
        id: 'mt-3',
        title: 'Strengthen exam & aptitude foundations',
        description: 'Solve 2 mock tests/month for CUET, JEE, EAMCET, UCEED, or placements.',
        timeframe: 'Month 5–6',
        freeResource: 'NTA Abhyas & Official Sample Papers',
        whyThis: 'Builds calm exam temperament early.',
      },
    ],
    longTerm: [
      {
        id: 'lt-1',
        title: isCollege
          ? 'Apply to 10+ internships with a tailored portfolio'
          : 'Target top entrance exams & scholarship programs',
        description: isCollege
          ? 'Use Internshala, LinkedIn, and alumni referrals with custom project links.'
          : 'Balance board exams with entrance prep and national scholarships.',
        timeframe: 'Year 1–2',
        freeResource: 'National Scholarship Portal & Internshala',
        whyThis: 'Turns preparation into concrete college or career offers.',
      },
      {
        id: 'lt-2',
        title: 'Earn an IIT/NPTEL or industry-recognized certificate',
        description: 'Complete an 8–12 week structured course in your chosen specialization.',
        timeframe: 'Year 2',
        freeResource: 'NPTEL / SWAYAM / Google Digital Garage',
        whyThis: 'Validates your expertise to recruiters and admissions panels.',
      },
      {
        id: 'lt-3',
        title: 'Launch a capstone project & prepare for first job / degree',
        description: 'Present your flagship work and complete 5+ mock interviews.',
        timeframe: 'Year 2–3',
        freeResource: 'CareerOS Identity Agent + GitHub Pages',
        whyThis: 'Bridges the final gap between learning and getting selected.',
      },
    ],
    certifications: [
      {
        name: 'SWAYAM / NPTEL Foundation Certificate',
        provider: 'IITs & Ministry of Education',
        cost: 'Free to learn',
        whyUseful: 'Widely trusted across Indian universities and employers.',
      },
      {
        name: 'Responsive Web & JS / Data Foundations',
        provider: 'freeCodeCamp',
        cost: 'Free',
        whyUseful: 'Project-verified certificates anyone can check online.',
      },
    ],
    coreSkills,
    alternativePathways: [
      {
        title: 'Product & Technical Consulting',
        streamOrDegree: isCollege
          ? 'Any degree + Analytics & Case Study portfolio'
          : 'MEC / MPC → BBA / B.Tech / Economics via CUET',
        whenToConsider:
          'If you enjoy teamwork, business strategy, and explaining ideas more than deep coding.',
        whyThis: 'Keeps you close to technology and startups with stronger communication focus.',
      },
      {
        title: 'Vocational / Skill-First Apprenticeship Track',
        streamOrDegree: 'Polytechnic Diploma / B.Voc / Skill India + Portfolio',
        whenToConsider: 'If you prefer hands-on practical work and faster entry into earning.',
        whyThis: 'Lower exam pressure while building high-demand practical skills.',
      },
    ],
  };
}
