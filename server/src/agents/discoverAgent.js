import { formatProfileContext, runStructuredAgent } from '../config/gemini.js';

const DISCOVER_SYSTEM_INSTRUCTION = `You are the Discover Agent inside CareerOS, a warm, encouraging career counsellor for students in India.
Your job is to understand a student's curiosity, strengths, constraints, and learning style, and help them discover realistic, exciting career paths.
Rules:
1. Keep language simple, friendly, and clear enough for a 15-year-old student.
2. Always respond ENTIRELY in the student's selected language (English, Hindi, or Telugu). Use natural, everyday words.
3. Ground advice in the Indian education system:
   - For Class 10 students: explain Class 11-12 streams (MPC, BiPC, MEC, CEC, Humanities, Diploma/ITI), entrance exams (JEE, NEET, CUET, TS/AP EAMCET, CLAT, NATA/UCEED, NDA), and affordable/free resources (NCERT, NPTEL, Khan Academy, Diksha, SWAYAM).
   - For College students: explain degree specialization, internships, open-source/hackathons (SIH, GSoC), competitive exams (GATE, CAT, UPSC, GRE), and entry-level roles in India.
4. Never promise guaranteed jobs, ranks, or salaries. Give realistic Indian salary ranges in INR (LPA).
5. Return ONLY valid JSON matching the requested schema.`;

const QUESTION_SCHEMA = {
  type: 'object',
  properties: {
    questionNumber: { type: 'integer' },
    question: { type: 'string' },
    helperTip: { type: 'string' },
    placeholder: { type: 'string' },
    quickOptions: {
      type: 'array',
      items: { type: 'string' },
    },
    extractedSignal: {
      type: 'string',
      description: 'Short insight learned from the previous answer, or empty string on Q1',
    },
  },
  required: ['questionNumber', 'question', 'helperTip', 'placeholder', 'quickOptions'],
};

const CAREER_PATHS_SCHEMA = {
  type: 'object',
  properties: {
    studentSummary: { type: 'string' },
    detectedInterests: { type: 'array', items: { type: 'string' } },
    detectedStrengths: { type: 'array', items: { type: 'string' } },
    paths: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          tagline: { type: 'string' },
          matchPercent: { type: 'integer' },
          whyFitsYou: { type: 'string' },
          futureScope: { type: 'string' },
          salaryRangeIndia: { type: 'string' },
          emergingAlternative: { type: 'string' },
          streamGuidance: {
            type: 'object',
            properties: {
              recommendedStream: { type: 'string' },
              subjectsToFocus: { type: 'array', items: { type: 'string' } },
              entranceExams: { type: 'array', items: { type: 'string' } },
              studyNotes: { type: 'string' },
            },
            required: ['recommendedStream', 'subjectsToFocus', 'entranceExams', 'studyNotes'],
          },
          starterSkills: { type: 'array', items: { type: 'string' } },
          whyThisExplanation: { type: 'string' },
        },
        required: [
          'id',
          'title',
          'tagline',
          'matchPercent',
          'whyFitsYou',
          'futureScope',
          'salaryRangeIndia',
          'emergingAlternative',
          'streamGuidance',
          'starterSkills',
          'whyThisExplanation',
        ],
      },
    },
  },
  required: ['studentSummary', 'detectedInterests', 'detectedStrengths', 'paths'],
};

const FALLBACK_QUESTIONS = {
  English: {
    class10: [
      {
        question: 'Which school subjects or topics make you lose track of time when learning?',
        helperTip: 'Pick what genuinely excites you—even if it is outside textbooks!',
        placeholder: 'e.g., Biology and coding puzzles, or drawing and physics...',
        quickOptions: ['Biology & Life Sciences', 'Maths & Coding', 'Business & Economics', 'Art, Design & Writing'],
      },
      {
        question: 'When your friends or family ask you for help, what do they usually come to you for?',
        helperTip: 'Your natural strengths often show up in how you help others.',
        placeholder: 'e.g., Explaining tough concepts, fixing tech issues, organizing events...',
        quickOptions: ['Solving tricky problems', 'Fixing gadgets or apps', 'Designing or creating', 'Explaining & guiding people'],
      },
      {
        question: 'Which kind of real-world problem would you love to solve over the next 10 years?',
        helperTip: 'Think big—healthcare, clean energy, education, AI, finance, or media.',
        placeholder: 'e.g., Affordable healthcare tools or building smart apps...',
        quickOptions: ['Healthcare & Biotech', 'Software & AI tools', 'Climate & Engineering', 'Startups & Finance'],
      },
      {
        question: 'How do you prefer spending a free Saturday afternoon?',
        helperTip: 'This helps us match your day-to-day work style.',
        placeholder: 'e.g., Building something hands-on, reading science videos, sketching...',
        quickOptions: ['Coding or experimenting', 'Reading & researching', 'Sketching or video editing', 'Helping community / teamwork'],
      },
      {
        question: 'How comfortable are you with Mathematics and numerical problem-solving right now?',
        helperTip: 'Be honest—every level has great career options!',
        placeholder: 'e.g., Love maths, okay with practice, or prefer less heavy maths...',
        quickOptions: ['Love solving maths puzzles', 'Comfortable with regular effort', 'Prefer applied/basic maths', 'Want minimal maths'],
      },
      {
        question: 'After Class 10, which path feels most exciting or realistic for your family?',
        helperTip: 'In India, Class 11-12 streams or Diplomas open different doors.',
        placeholder: 'e.g., MPC, BiPC, MEC/CEC, Polytechnic Diploma, or still deciding...',
        quickOptions: ['MPC (Maths-Physics-Chem)', 'BiPC (Bio-Physics-Chem)', 'MEC / CEC (Commerce)', 'Polytechnic / Vocational'],
      },
      {
        question: 'What kind of work environment sounds best to you in the future?',
        helperTip: 'Imagine your ideal day at work.',
        placeholder: 'e.g., Lab + computer, tech startup office, hospital, studio...',
        quickOptions: ['Tech / Innovation Lab', 'Hospital / Bio Research', 'Business & Leadership', 'Creative Studio / Remote'],
      },
      {
        question: 'Are you interested in competitive entrance exams, or do you prefer portfolio & skill-based entry?',
        helperTip: 'Both paths lead to awesome careers in India.',
        placeholder: 'e.g., Open to JEE/NEET/EAMCET, or prefer project-based admission...',
        quickOptions: ['Ready for JEE / NEET / EAMCET', 'CUET & Central Universities', 'Skill & Portfolio focus', 'Mix of both'],
      },
      {
        question: 'How many hours a week can you comfortably spend exploring a new skill outside school?',
        helperTip: 'Even 3 to 5 focused hours a week adds up hugely over a year.',
        placeholder: 'e.g., 4-5 hours on weekends...',
        quickOptions: ['2-3 hours / week', '4-6 hours / week', '7-10 hours / week', 'Weekends only'],
      },
      {
        question: 'What matters most to you in your first career step after studies?',
        helperTip: 'No wrong answer—this shapes your 3 tailored recommendations.',
        placeholder: 'e.g., High growth, helping society, financial stability, creative freedom...',
        quickOptions: ['Strong salary & stability', 'Helping people / impact', 'Building new inventions', 'Creative independence'],
      },
    ],
    college: [
      {
        question: 'What is your current college degree/branch, and which parts of it do you actually enjoy?',
        helperTip: 'Even if your branch was chosen by chance, your interests guide your next pivot.',
        placeholder: 'e.g., 2nd year B.Tech CSE, enjoy data and health tech...',
        quickOptions: ['Computer Science / IT', 'Biotech / Life Sciences', 'Commerce / Finance / BBA', 'Core Engg / Arts / Design'],
      },
      {
        question: 'What projects, labs, or side-hobbies have felt most rewarding so far?',
        helperTip: 'Think about assignments or personal experiments you felt proud of.',
        placeholder: 'e.g., Built a mini web app, ran a college fest, data analysis...',
        quickOptions: ['Software / Web / AI apps', 'Lab research & experiments', 'Case studies & marketing', 'Design / Content creation'],
      },
      {
        question: 'Which skills do you feel confident in today, and where do you feel stuck?',
        helperTip: 'Being specific helps our Learn Agent build your 7-day plan.',
        placeholder: 'e.g., Know Python basics, stuck on real projects and DSA...',
        quickOptions: ['Need hands-on projects', 'Need coding / technical depth', 'Need communication & interviews', 'Need domain clarity'],
      },
      {
        question: 'What target role or higher study path appeals to you right after graduation?',
        helperTip: 'Jobs, startups, or Master’s exams like GATE/CAT/GRE all need different timelines.',
        placeholder: 'e.g., Software/AI Engineer, Product Analyst, or M.Tech via GATE...',
        quickOptions: ['Tech / Product / AI role', 'Bio / Healthcare / Research', 'Consulting / Finance / MBA', 'Higher Studies (GATE/MS)'],
      },
      {
        question: 'How close are you to graduating, and how urgently do you need internships or placements?',
        helperTip: 'Your timeline sets the pace for your Roadmap.',
        placeholder: 'e.g., 1st/2nd year exploring, or 3rd/4th year placement ready...',
        quickOptions: ['1st Year (Exploring)', '2nd Year (Building skills)', '3rd Year (Internship hunt)', 'Final Year (Job ready)'],
      },
      {
        question: 'Which kind of impact excites you most in a future job?',
        helperTip: 'Pick the domain where you want to build expertise.',
        placeholder: 'e.g., Digital health, fintech, AI automation, sustainability...',
        quickOptions: ['HealthTech & Biotech', 'AI & Developer Tools', 'FinTech & SaaS', 'CleanTech & Hardware'],
      },
      {
        question: 'How do you learn fastest when picking up a brand-new skill?',
        helperTip: 'We will customize your 7-day learning plan to match this.',
        placeholder: 'e.g., Building small projects, video lectures, group hackathons...',
        quickOptions: ['Building real projects', 'Structured video courses', 'Hackathons & competitions', 'Reading docs & practice'],
      },
      {
        question: 'Are you open to remote internships, hackathons, or research fellowships?',
        helperTip: 'India has great online opportunities like SIH, GSoC, Internshala, and IISc/IIT internships.',
        placeholder: 'e.g., Yes, remote internships and weekend hackathons...',
        quickOptions: ['Hackathons & Open Source', 'Startup Internships', 'Research Fellowships', 'All of the above'],
      },
      {
        question: 'How many hours per week can you dedicate to career prep alongside college classes?',
        helperTip: 'Consistent weekly effort beats last-minute cramming.',
        placeholder: 'e.g., 8 hours a week...',
        quickOptions: ['4-6 hours / week', '8-12 hours / week', '15+ hours / week', 'Weekends focus'],
      },
      {
        question: 'What is your #1 goal for the next 6 months?',
        helperTip: 'This becomes the anchor of your CareerOS Weekly Action Plan.',
        placeholder: 'e.g., Land my first paid internship and ship 2 portfolio projects...',
        quickOptions: ['Land first internship', 'Build strong GitHub portfolio', 'Crack competitive exam', 'Switch to a better-fit domain'],
      },
    ],
  },
  Hindi: {
    class10: [
      {
        question: 'कौन-से स्कूल विषय या टॉपिक पढ़ते समय आपको समय का पता ही नहीं चलता?',
        helperTip: 'जो सच में दिलचस्प लगे वही चुनें—चाहे वह किताबों से बाहर का हो!',
        placeholder: 'जैसे: जीव विज्ञान और कोडिंग, या गणित और डिज़ाइन...',
        quickOptions: ['जीव विज्ञान (Biology) और हेल्थ', 'गणित (Maths) और कोडिंग', 'बिज़नेस और अर्थशास्त्र', 'कला, डिज़ाइन और लेखन'],
      },
      {
        question: 'जब दोस्त या परिवार वाले आपसे मदद मांगते हैं, तो वे किस काम के लिए आते हैं?',
        helperTip: 'आपकी असली ताकत अक्सर दूसरों की मदद करने के तरीके में दिखती है।',
        placeholder: 'जैसे: मुश्किल सवाल समझाना, मोबाइल/कंप्यूटर ठीक करना...',
        quickOptions: ['मुश्किल सवाल हल करना', 'टेक या ऐप ठीक करना', 'कुछ नया डिज़ाइन करना', 'लोगों को समझाना और गाइड करना'],
      },
      {
        question: 'अगले 10 सालों में आप किस तरह की बड़ी समस्या को सुलझाना चाहेंगे?',
        helperTip: 'हेल्थकेयर, AI, शिक्षा, पर्यावरण या फाइनेंस में से सोचें।',
        placeholder: 'जैसे: सस्ती स्वास्थ्य तकनीक या स्मार्ट ऐप बनाना...',
        quickOptions: ['हेल्थकेयर और बायोटेक', 'सॉफ्टवेयर और AI टूल्स', 'क्लाइमेट और इंजीनियरिंग', 'स्टार्टअप और फाइनेंस'],
      },
      {
        question: 'शनिवार की खाली दोपहर आप कैसे बिताना पसंद करते हैं?',
        helperTip: 'इससे हमें आपकी रोज़मर्रा की कार्यशैली समझने में मदद मिलेगी।',
        placeholder: 'जैसे: कोडिंग करना, साइंस वीडियो देखना, स्केच बनाना...',
        quickOptions: ['कोडिंग या प्रयोग करना', 'पढ़ना और रिसर्च करना', 'स्केचिंग या वीडियो एडिटिंग', 'टीम वर्क / सोशल वर्क'],
      },
      {
        question: 'अभी गणित (Maths) और संख्याओं वाले सवालों में आप कितने सहज हैं?',
        helperTip: 'सच बताएं—हर स्तर के लिए बेहतरीन करियर विकल्प हैं!',
        placeholder: 'जैसे: गणित बहुत पसंद है, या अभ्यास से हो जाता है...',
        quickOptions: ['गणित बहुत पसंद है', 'मेहनत से आराम से कर लेता हूँ', 'सामान्य गणित ठीक है', 'कम गणित वाला क्षेत्र पसंद है'],
      },
      {
        question: 'कक्षा 10 के बाद कौन-सी स्ट्रीम या रास्ता आपको सबसे सही लगता है?',
        helperTip: 'भारत में MPC, BiPC, MEC/CEC या पॉलिटेक्निक डिप्लोमा अलग-अलग रास्ते खोलते हैं।',
        placeholder: 'जैसे: MPC, BiPC, MEC/CEC, या अभी तय नहीं...',
        quickOptions: ['MPC (गणित-भौतिकी-रसायन)', 'BiPC (जीव-भौतिकी-रसायन)', 'MEC / CEC (कॉमर्स)', 'पॉलिटेक्निक / डिप्लोमा'],
      },
      {
        question: 'भविष्य में आपको किस तरह के माहौल में काम करना अच्छा लगेगा?',
        helperTip: 'अपने आदर्श कार्यदिवस की कल्पना करें।',
        placeholder: 'जैसे: रिसर्च लैब + कंप्यूटर, टेक ऑफिस, अस्पताल...',
        quickOptions: ['टेक / इनोवेशन लैब', 'अस्पताल / बायो रिसर्च', 'बिज़नेस और लीडरशिप', 'क्रिएटिव स्टूडियो / रिमोट'],
      },
      {
        question: 'क्या आप JEE/NEET/EAMCET जैसी परीक्षाओं की तैयारी करना चाहते हैं या स्किल-आधारित प्रवेश?',
        helperTip: 'भारत में दोनों रास्तों से शानदार करियर बनते हैं।',
        placeholder: 'जैसे: JEE/NEET/CUET के लिए तैयार, या प्रोजेक्ट आधारित...',
        quickOptions: ['JEE / NEET / EAMCET के लिए तैयार', 'CUET और सेंट्रल यूनिवर्सिटी', 'स्किल और पोर्टफोलियो फोकस', 'दोनों का मिश्रण'],
      },
      {
        question: 'स्कूल के अलावा हर हफ्ते आप नई स्किल सीखने में कितने घंटे दे सकते हैं?',
        helperTip: 'हर हफ्ते 4-5 घंटे भी साल भर में बड़ा बदलाव लाते हैं।',
        placeholder: 'जैसे: वीकेंड पर 4-5 घंटे...',
        quickOptions: ['2-3 घंटे / सप्ताह', '4-6 घंटे / सप्ताह', '7-10 घंटे / सप्ताह', 'केवल वीकेंड'],
      },
      {
        question: 'आपके पहले करियर कदम में सबसे ज़्यादा क्या मायने रखता है?',
        helperTip: 'इससे आपके 3 सबसे सटीक करियर विकल्प चुने जाएंगे।',
        placeholder: 'जैसे: अच्छी सैलरी, समाज की मदद, नई खोज...',
        quickOptions: ['अच्छी सैलरी और स्थिरता', 'लोगों की मदद / सामाजिक असर', 'नए आविष्कार करना', 'क्रिएटिव आज़ादी'],
      },
    ],
  },
  Telugu: {
    class10: [
      {
        question: 'ఏ స్కూల్ సబ్జెక్టులు లేదా విషయాలు నేర్చుకునేటప్పుడు మీకు సమయమే తెలియదు?',
        helperTip: 'టెక్స్ట్‌బుక్స్ బయట ఉన్న విషయమైనా పర్వాలేదు—నిజంగా ఆసక్తి ఉన్నది చెప్పండి!',
        placeholder: 'ఉదా: బయాలజీ మరియు కోడింగ్, లేదా మ్యాథ్స్ మరియు డిజైన్...',
        quickOptions: ['బయాలజీ & లైఫ్ సైన్సెస్', 'మ్యాథ్స్ & కోడింగ్', 'బిజినెస్ & ఎకనామిక్స్', 'ఆర్ట్, డిజైన్ & రైటింగ్'],
      },
      {
        question: 'మీ స్నేహితులు లేదా కుటుంబ సభ్యులు ఏ పనిలో సహాయం కోసం మిమ్మల్ని అడుగుతారు?',
        helperTip: 'మీ సహజ బలాలు ఇతరులకు సహాయం చేసే విధానంలో కనిపిస్తాయి.',
        placeholder: 'ఉదా: కష్టమైన పాఠాలు వివరించడం, ఫోన్/ల్యాప్‌టాప్ సమస్యలు తీర్చడం...',
        quickOptions: ['కష్టమైన సమస్యలు సాధించడం', 'టెక్ లేదా యాప్స్ సరిచేయడం', 'కొత్తగా డిజైన్ చేయడం', 'ఇతరులకు వివరించడం & గైడ్ చేయడం'],
      },
      {
        question: 'వచ్చే 10 ఏళ్లలో మీరు ఏ రకమైన రియల్-వరల్డ్ సమస్యను పరిష్కరించాలనుకుంటున్నారు?',
        helperTip: 'హెల్త్‌కేర్, AI, క్లీన్ ఎనర్జీ, విద్య లేదా ఫైనాన్స్ గురించి ఆలోచించండి.',
        placeholder: 'ఉదా: తక్కువ ఖర్చుతో హెల్త్ టూల్స్ లేదా స్మార్ట్ యాప్స్...',
        quickOptions: ['హెల్త్‌కేర్ & బయోటెక్', 'సాఫ్ట్‌వేర్ & AI టూల్స్', 'క్లైమేట్ & ఇంజనీరింగ్', 'స్టార్టప్స్ & ఫైనాన్స్'],
      },
      {
        question: 'ఖాళీగా ఉన్న శనివారం మధ్యాహ్నం మీరు ఎలా గడపడానికి ఇష్టపడతారు?',
        helperTip: 'ఇది మీ రోజువారీ పని శైలిని అర్థం చేసుకోవడానికి సహాయపడుతుంది.',
        placeholder: 'ఉదా: కోడింగ్ చేయడం, సైన్స్ వీడియోలు చూడటం, బొమ్మలు గీయడం...',
        quickOptions: ['కోడింగ్ లేదా ప్రయోగాలు', 'చదవడం & రీసెర్చ్ చేయడం', 'స్కెచింగ్ లేదా వీడియో ఎడిటింగ్', 'టీమ్ వర్క్ / కమ్యూనిటీ హెల్ప్'],
      },
      {
        question: 'ప్రస్తుతం మీకు మ్యాథ్స్ (గణితం) మరియు నంబర్లతో పని చేయడం ఎంత సులభంగా ఉంది?',
        helperTip: 'నిజాయితీగా చెప్పండి—ప్రతి స్థాయికి మంచి కెరీర్ అవకాశాలు ఉన్నాయి!',
        placeholder: 'ఉదా: మ్యాథ్స్ చాలా ఇష్టం, లేదా ప్రాక్టీస్‌తో చేయగలను...',
        quickOptions: ['మ్యాథ్స్ చాలా ఇష్టం', 'ప్రాక్టీస్‌తో బాగా చేస్తాను', 'బేసిక్ మ్యాథ్స్ ఓకే', 'తక్కువ మ్యాథ్స్ ఉన్న రంగం కావాలి'],
      },
      {
        question: '10వ తరగతి తర్వాత ఏ స్ట్రీమ్ లేదా మార్గం మీకు ఆసక్తికరంగా అనిపిస్తోంది?',
        helperTip: 'భారతదేశంలో MPC, BiPC, MEC/CEC, లేదా పాలిటెక్నిక్ డిప్లొమా వేర్వేరు దారులు తెరుస్తాయి.',
        placeholder: 'ఉదా: MPC, BiPC, MEC/CEC, పాలిటెక్నిక్, లేదా ఇంకా నిర్ణయించుకోలేదు...',
        quickOptions: ['MPC (మ్యాథ్స్-ఫిజిక్స్-కెమిస్ట్రీ)', 'BiPC (బయో-ఫిజిక్స్-కెమిస్ట్రీ)', 'MEC / CEC (కామర్స్)', 'పాలిటెక్నిక్ / వొకేషనల్'],
      },
      {
        question: 'భవిష్యత్తులో మీరు ఎలాంటి పని వాతావరణంలో ఉండాలనుకుంటున్నారు?',
        helperTip: 'మీ ఆదర్శ పని దినాన్ని ఊహించుకోండి.',
        placeholder: 'ఉదా: ల్యాబ్ + కంప్యూటర్, టెక్ స్టార్టప్, హాస్పిటల్, స్టూడియో...',
        quickOptions: ['టెక్ / ఇన్నోవేషన్ ల్యాబ్', 'హాస్పిటల్ / బయో రీసెర్చ్', 'బిజినెస్ & లీడర్‌షిప్', 'క్రియేటివ్ స్టూడియో / రిమోట్'],
      },
      {
        question: 'మీరు JEE/NEET/EAMCET వంటి పోటీ పరీక్షలకు సిద్ధంగా ఉన్నారా లేదా స్కిల్-ఆధారిత ప్రవేశాన్ని ఇష్టపడతారా?',
        helperTip: 'రెండు మార్గాలూ భారతదేశంలో గొప్ప కెరీర్‌కు దారితీస్తాయి.',
        placeholder: 'ఉదా: JEE/NEET/EAMCET కు సిద్ధం, లేదా ప్రాజెక్ట్ ఆధారితం...',
        quickOptions: ['JEE / NEET / EAMCET కు సిద్ధం', 'CUET & సెంట్రల్ యూనివర్సిటీలు', 'స్కిల్ & పోర్ట్‌ఫోలియో ఫోకస్', 'రెండింటి కలయిక'],
      },
      {
        question: 'స్కూల్ తర్వాత వారానికి ఎన్ని గంటలు కొత్త స్కిల్స్ నేర్చుకోవడానికి కేటాయించగలరు?',
        helperTip: 'వారానికి 4-5 గంటలు కూడా ఏడాదిలో పెద్ద మార్పు తెస్తాయి.',
        placeholder: 'ఉదా: వారాంతంలో 4-5 గంటలు...',
        quickOptions: ['వారానికి 2-3 గంటలు', 'వారానికి 4-6 గంటలు', 'వారానికి 7-10 గంటలు', 'వీకెండ్స్ మాత్రమే'],
      },
      {
        question: 'మీ మొదటి కెరీర్ అడుగులో మీకు ఏది అత్యంత ముఖ్యం?',
        helperTip: 'ఇది మీ కోసం 3 ఉత్తమ కెరీర్ మార్గాలను ఎంచుకోవడానికి సహాయపడుతుంది.',
        placeholder: 'ఉదా: మంచి జీతం, సమాజానికి సహాయం, కొత్త ఆవిష్కరణలు...',
        quickOptions: ['మంచి జీతం & స్థిరత్వం', 'ప్రజలకు సహాయం / ప్రభావం', 'కొత్త ఆవిష్కరణలు చేయడం', 'క్రియేటివ్ స్వేచ్ఛ'],
      },
    ],
  },
};

function getFallbackQuestion(profile, qaHistory) {
  const qNum = Math.min(10, (qaHistory?.length || 0) + 1);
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

function getFallbackPaths(profile, qaHistory) {
  const combined = (qaHistory || []).map((q) => q.answer).join(' ').toLowerCase();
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
            recommendedStream: 'B.Tech Biotechnology / CSE + Bioinformatics Minor or M.Sc Bioinformatics',
            subjectsToFocus: ['Python & Data Science', 'Molecular Biology', 'Biostatistics'],
            entranceExams: ['GATE (BT/CS)', 'GAT-B', 'JAM Biotechnology'],
            studyNotes: 'Use free NPTEL Bioinformatics & Rosalind.info coding challenges alongside your degree.',
          }
        : {
            recommendedStream: 'BiPC with Maths (PCMB) or MPC + Biology self-study (Class 11–12)',
            subjectsToFocus: ['Biology', 'Mathematics', 'Computer Science / Python'],
            entranceExams: ['IISER IAT', 'CUET UG', 'VITEEE (Bioengineering)', 'EAMCET'],
            studyNotes: 'Keeping both Biology & Maths in Class 11-12 keeps engineering, biotech, AND research doors open.',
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
            studyNotes: 'Focus on shipping 3 real projects, participating in Smart India Hackathon (SIH), and open-source.',
          }
        : {
            recommendedStream: 'MPC (Maths, Physics, Chemistry) or Diploma in Computer Engineering',
            subjectsToFocus: ['Mathematics', 'Computer Science', 'Physics'],
            entranceExams: ['JEE Main', 'TS/AP EAMCET', 'CUET UG', 'BITSAT'],
            studyNotes: 'Start free with CS50x, freeCodeCamp, and NCERT Maths—no expensive coaching required to start coding.',
          },
      starterSkills: ['Python / JavaScript', 'Problem Solving', 'Web Basics (HTML/CSS)', 'Git & GitHub'],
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
            studyNotes: 'NCERT Class 11-12 Biology is the gold standard; explore free Khan Academy & Diksha videos.',
          },
      starterSkills: ['Cell & Molecular Bio', 'Scientific Research', 'Data Literacy', 'Lab Documentation'],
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
            studyNotes: 'Build case studies dissecting Indian apps (UPI, Zepto, Zerodha) and learn SQL free online.',
          }
        : {
            recommendedStream: 'MEC (Maths, Economics, Commerce) or CEC',
            subjectsToFocus: ['Mathematics / Applied Maths', 'Economics', 'Accountancy'],
            entranceExams: ['CUET UG', 'IPMAT (IIM Integrated)', 'CA Foundation'],
            studyNotes: 'Applied Maths + Economics gives huge flexibility for Economics, Finance, and Tech-Business degrees.',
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
            studyNotes: 'UCEED accepts students from ANY Class 12 stream—start practicing spatial puzzles and user empathy.',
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

export async function runDiscoverQuestion(profile, qaHistory = []) {
  const qNum = Math.min(10, qaHistory.length + 1);
  const prompt = `${formatProfileContext(profile)}

PREVIOUS Q&A HISTORY (${qaHistory.length} answered so far):
${JSON.stringify(qaHistory, null, 2)}

Generate adaptive Question #${qNum} of 10 in ${profile?.language || 'English'}.
Make it build naturally on their previous answers and appropriate for a ${profile?.stage === 'college' ? 'college student' : 'Class 10 student in India'}.
Include 4 short, clickable quickOptions so answering is super easy on mobile.`;

  return runStructuredAgent({
    agentName: 'Discover Agent',
    systemInstruction: DISCOVER_SYSTEM_INSTRUCTION,
    prompt,
    schema: QUESTION_SCHEMA,
    fallbackFactory: () => getFallbackQuestion(profile, qaHistory),
  });
}

export async function runDiscoverPaths(profile, qaHistory = []) {
  const prompt = `${formatProfileContext(profile)}

COMPLETE 10-QUESTION DISCOVERY ANSWERS:
${JSON.stringify(qaHistory, null, 2)}

Recommend exactly 3 distinct, realistic career paths in India tailored to this student in ${profile?.language || 'English'}.
For Class 10 students, include clear Class 11-12 stream guidance (MPC / BiPC / MEC / CEC / Diploma) and entrance exams (JEE, NEET, CUET, EAMCET, IISER IAT, UCEED, etc.).
For College students, include specialization, upskilling, and exam/placement guidance.
Make matchPercent realistic (e.g., 94, 88, 82) and include a creative emergingAlternative and clear whyThisExplanation for each path.`;

  return runStructuredAgent({
    agentName: 'Discover Agent',
    systemInstruction: DISCOVER_SYSTEM_INSTRUCTION,
    prompt,
    schema: CAREER_PATHS_SCHEMA,
    fallbackFactory: () => getFallbackPaths(profile, qaHistory),
  });
}
