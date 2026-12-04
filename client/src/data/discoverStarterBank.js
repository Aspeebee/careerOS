export const PRELOADED_STARTER_COUNT = 3;

const STARTER_QUESTIONS = {
  English: {
    class10: [
      {
        question: 'Which school subjects or topics make you lose track of time when learning?',
        helperTip: 'Pick what genuinely excites you—even if it is outside textbooks!',
        placeholder: 'e.g., Biology and coding puzzles, or drawing and physics...',
        quickOptions: [
          'Biology & Life Sciences',
          'Maths & Coding',
          'Business & Economics',
          'Art, Design & Writing',
        ],
      },
      {
        question:
          'When your friends or family ask you for help, what do they usually come to you for?',
        helperTip: 'Your natural strengths often show up in how you help others.',
        placeholder: 'e.g., Explaining tough concepts, fixing tech issues, organizing events...',
        quickOptions: [
          'Solving tricky problems',
          'Fixing gadgets or apps',
          'Designing or creating',
          'Explaining & guiding people',
        ],
      },
      {
        question:
          'Which kind of real-world problem would you love to solve over the next 10 years?',
        helperTip: 'Think big—healthcare, clean energy, education, AI, finance, or media.',
        placeholder: 'e.g., Affordable healthcare tools or building smart apps...',
        quickOptions: [
          'Healthcare & Biotech',
          'Software & AI tools',
          'Climate & Engineering',
          'Startups & Finance',
        ],
      },
    ],
    college: [
      {
        question:
          'What is your current college degree/branch, and which parts of it do you actually enjoy?',
        helperTip:
          'Even if your branch was chosen by chance, your interests guide your next pivot.',
        placeholder: 'e.g., 2nd year B.Tech CSE, enjoy data and health tech...',
        quickOptions: [
          'Computer Science / IT',
          'Biotech / Life Sciences',
          'Commerce / Finance / BBA',
          'Core Engg / Arts / Design',
        ],
      },
      {
        question: 'What projects, labs, or side-hobbies have felt most rewarding so far?',
        helperTip: 'Think about assignments or personal experiments you felt proud of.',
        placeholder: 'e.g., Built a mini web app, ran a college fest, data analysis...',
        quickOptions: [
          'Software / Web / AI apps',
          'Lab research & experiments',
          'Case studies & marketing',
          'Design / Content creation',
        ],
      },
      {
        question: 'Which skills do you feel confident in today, and where do you feel stuck?',
        helperTip: 'Being specific helps our Learn Agent build your 7-day plan.',
        placeholder: 'e.g., Know Python basics, stuck on real projects and DSA...',
        quickOptions: [
          'Need hands-on projects',
          'Need coding / technical depth',
          'Need communication & interviews',
          'Need domain clarity',
        ],
      },
    ],
  },
  Hindi: {
    class10: [
      {
        question: 'कौन-से स्कूल विषय या टॉपिक पढ़ते समय आपको समय का पता ही नहीं चलता?',
        helperTip: 'जो सच में दिलचस्प लगे वही चुनें—चाहे वह किताबों से बाहर का हो!',
        placeholder: 'जैसे: जीव विज्ञान और कोडिंग, या गणित और डिज़ाइन...',
        quickOptions: [
          'जीव विज्ञान (Biology) और हेल्थ',
          'गणित (Maths) और कोडिंग',
          'बिज़नेस और अर्थशास्त्र',
          'कला, डिज़ाइन और लेखन',
        ],
      },
      {
        question: 'जब दोस्त या परिवार वाले आपसे मदद मांगते हैं, तो वे किस काम के लिए आते हैं?',
        helperTip: 'आपकी असली ताकत अक्सर दूसरों की मदद करने के तरीके में दिखती है।',
        placeholder: 'जैसे: मुश्किल सवाल समझाना, मोबाइल/कंप्यूटर ठीक करना...',
        quickOptions: [
          'मुश्किल सवाल हल करना',
          'टेक या ऐप ठीक करना',
          'कुछ नया डिज़ाइन करना',
          'लोगों को समझाना और गाइड करना',
        ],
      },
      {
        question: 'अगले 10 सालों में आप किस तरह की बड़ी समस्या को सुलझाना चाहेंगे?',
        helperTip: 'हेल्थकेयर, AI, शिक्षा, पर्यावरण या फाइनेंस में से सोचें।',
        placeholder: 'जैसे: सस्ती स्वास्थ्य तकनीक या स्मार्ट ऐप बनाना...',
        quickOptions: [
          'हेल्थकेयर और बायोटेक',
          'सॉफ्टवेयर और AI टूल्स',
          'क्लाइमेट और इंजीनियरिंग',
          'स्टार्टअप और फाइनेंस',
        ],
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
        quickOptions: [
          'కష్టమైన సమస్యలు సాధించడం',
          'టెక్ లేదా యాప్స్ సరిచేయడం',
          'కొత్తగా డిజైన్ చేయడం',
          'ఇతరులకు వివరించడం & గైడ్ చేయడం',
        ],
      },
      {
        question: 'వచ్చే 10 ఏళ్లలో మీరు ఏ రకమైన రియల్-వరల్డ్ సమస్యను పరిష్కరించాలనుకుంటున్నారు?',
        helperTip: 'హెల్త్‌కేర్, AI, క్లీన్ ఎనర్జీ, విద్య లేదా ఫైనాన్స్ గురించి ఆలోచించండి.',
        placeholder: 'ఉదా: తక్కువ ఖర్చుతో హెల్త్ టూల్స్ లేదా స్మార్ట్ యాప్స్...',
        quickOptions: ['హెల్త్‌కేర్ & బయోటెక్', 'సాఫ్ట్‌వేర్ & AI టూల్స్', 'క్లైమేట్ & ఇంజనీరింగ్', 'స్టార్టప్స్ & ఫైనాన్స్'],
      },
    ],
  },
};

/**
 * Returns a pre-loaded Discover starter question (Q1–Q3) for zero-latency client onboarding.
 * @param {object} [profile={}] Student profile containing stage and language
 * @param {Array<object>} [qaHistory=[]] Answers collected so far
 * @returns {object|null} Question payload when index < 3, otherwise null (calls Gemini adaptive API)
 */
export function getStarterDiscoverQuestion(profile = {}, qaHistory = []) {
  const index = Array.isArray(qaHistory) ? qaHistory.length : 0;
  if (index >= PRELOADED_STARTER_COUNT) return null;

  const lang = profile?.language || 'English';
  const stage = profile?.stage === 'college' ? 'college' : 'class10';
  const langBank = STARTER_QUESTIONS[lang] || STARTER_QUESTIONS.English;
  const list = langBank[stage] || langBank.class10 || STARTER_QUESTIONS.English.class10;
  const template = list[index];
  if (!template) return null;

  const prevAnswer = qaHistory[index - 1]?.answer;
  return {
    questionNumber: index + 1,
    ...template,
    extractedSignal: prevAnswer ? `Noted "${prevAnswer}"` : '',
  };
}
