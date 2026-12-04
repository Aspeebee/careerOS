import {
  FALLBACK_STREAM_CHUNK_WORDS,
  FALLBACK_STREAM_DELAY_MS,
  MAX_CHAT_HISTORY_CONTEXT,
} from '../config/constants.js';
import {
  createInteractionWithTimeout,
  formatProfileContext,
  getGeminiClient,
  getGeminiFlashModel,
  runStructuredAgent,
} from '../config/gemini.js';
import { adaptWeeklyPlan, buildTrackerSuggestions } from '../utils/careerLogic.js';

const SPECIALIST_DESCRIPTIONS = {
  'Discover Agent':
    'Helps clarify interests, Class 11-12 streams (MPC/BiPC/MEC/CEC/Diploma), and alternative careers.',
  'Roadmap Agent':
    'Plans 1-month, 6-month, and 2-3 year milestones, exams (JEE/NEET/CUET/EAMCET), and certifications.',
  'Learn Agent':
    'Advises on skill gaps, 7-day study plans, free resources (NCERT/NPTEL/freeCodeCamp), quizzes, and projects.',
  'Opportunity Agent':
    'Guides on hackathons (SIH, ATL), internships, scholarships, and deadlines in India.',
  'Identity Agent':
    'Reviews resumes, GitHub portfolios, LinkedIn profiles, and mock interview practice.',
};

/**
 * Routes a student's chat message to the best-fit CareerOS specialist agent.
 * @param {string} [message=''] Incoming chat message
 * @returns {string} Specialist agent display name
 */
export function routeToSpecialist(message = '') {
  const m = message.toLowerCase();
  if (/hackathon|intern|scholar|contest|workshop|apply|deadline|siH|job|tracker|offer/i.test(m)) {
    return 'Opportunity Agent';
  }
  if (/resume|cv|interview|portfolio|linkedin|bio|feedback/i.test(m)) {
    return 'Identity Agent';
  }
  if (/learn|skill|quiz|project|github|python|code|study|resource|course/i.test(m)) {
    return 'Learn Agent';
  }
  if (/roadmap|milestone|exam|jee|neet|cuet|eamcet|stream|mpc|bipc|mec|cec|certif/i.test(m)) {
    return 'Roadmap Agent';
  }
  if (/interest|career|confused|discover|switch|aptitude|what should i become/i.test(m)) {
    return 'Discover Agent';
  }
  return 'Roadmap Agent';
}

const WEEKLY_PLAN_SCHEMA = {
  type: 'object',
  properties: {
    weekNumber: { type: 'integer' },
    focusTheme: { type: 'string' },
    adaptationNote: { type: 'string' },
    nextBestStep: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        ctaTab: { type: 'string' },
        ctaLabel: { type: 'string' },
        whyThis: { type: 'string' },
      },
      required: ['title', 'description', 'ctaTab', 'ctaLabel', 'whyThis'],
    },
    tasks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          category: { type: 'string', enum: ['learning', 'project', 'opportunity'] },
          title: { type: 'string' },
          duration: { type: 'string' },
          resource: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: ['id', 'category', 'title', 'duration', 'resource', 'whyThis'],
      },
    },
    suggestionForApproval: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        detail: { type: 'string' },
        impactArea: { type: 'string' },
        whyThis: { type: 'string' },
      },
      required: ['id', 'title', 'detail', 'impactArea', 'whyThis'],
    },
  },
  required: [
    'weekNumber',
    'focusTheme',
    'adaptationNote',
    'nextBestStep',
    'tasks',
    'suggestionForApproval',
  ],
};

function getFallbackWeeklyPlan(profile, checkInNote = '') {
  return adaptWeeklyPlan(profile, checkInNote);
}

/**
 * Generates or adapts a Weekly Action Plan (learning, project, opportunity) from profile progress and check-in notes.
 * @param {object} profile Full student profile
 * @param {string} [checkInNote=''] Student's weekly check-in reflection
 * @returns {Promise<{data: object, meta: object}>} Structured weekly plan and agent metadata
 */
export async function runWeeklyPlanAgent(profile, checkInNote = '') {
  const prevTasks = profile?.weeklyPlan?.tasks || [];
  const completedTasks = prevTasks.filter((t) => t.completed).map((t) => t.title);

  const prompt = `${formatProfileContext(profile)}

PREVIOUS WEEKLY PLAN TASKS COMPLETED:
${JSON.stringify(completedTasks)}

STUDENT WEEKLY CHECK-IN NOTE:
"${checkInNote || 'First time generating weekly action plan.'}"

Generate an adapted Weekly Action Plan in ${profile?.language || 'English'} with:
1. Exactly 3 tasks (1 'learning', 1 'project', 1 'opportunity') using free India-relevant resources (reference active application deadlines from profile.applications if any exist).
2. One 'nextBestStep' card based on actual profile progress (ctaTab must be one of: 'discover', 'roadmap', 'learn', 'opportunities', 'applications', 'identity').
3. One 'suggestionForApproval' for human-in-control (Approve / Edit / Skip).
4. A concise 'whyThis' on every item.`;

  return runStructuredAgent({
    agentName: 'Orchestrator & Roadmap Agent',
    systemInstruction: `You are the CareerOS Orchestrator Agent. Respond ENTIRELY in ${
      profile?.language || 'English'
    }. Keep tasks small, realistic, and motivating for a student in India. Return ONLY valid JSON.`,
    prompt,
    schema: WEEKLY_PLAN_SCHEMA,
    model: getGeminiFlashModel(),
    fallbackFactory: () => getFallbackWeeklyPlan(profile, checkInNote),
  });
}

function buildFallbackChatReply(message, specialist, profile) {
  const name = profile?.name || 'there';
  const pathTitle = profile?.chosenPath?.title || 'your chosen career path';
  const isCollege = profile?.stage === 'college';
  const lang = profile?.language || 'English';

  let reply = '';
  let proposal = null;

  if (lang === 'Hindi') {
    reply = `नमस्ते ${name}! (${specialist} द्वारा मार्गदर्शन)\n\nआपके लक्ष्य **"${pathTitle}"** और आपकी प्रोफ़ाइल को देखते हुए, मेरी सलाह है कि आप इस हफ्ते छोटे-छोटे प्रैक्टिकल कदम उठाएँ:\n1. **सीखें:** रोज़ 30 मिनट NCERT / NPTEL या freeCodeCamp से बुनियादी कॉन्सेप्ट पक्के करें।\n2. **बनाएँ:** एक छोटा मिनी-प्रोजेक्ट या नोट्स GitHub पर सेव करें।\n3. **अवसर:** छात्र हैकाथॉन या स्कॉलरशिप की डेडलाइन चेक करें।\n\nक्या आप चाहेंगे कि मैं इसे आपके Weekly Action Plan में जोड़ दूँ?`;
  } else if (lang === 'Telugu') {
    reply = `హలో ${name}! (${specialist} సహాయంతో)\n\nమీ లక్ష్యం **"${pathTitle}"** ప్రకారం ఈ వారం మీరు తీసుకోవాల్సిన సులభమైన అడుగులు:\n1. **నేర్చుకోండి:** రోజుకు 30 నిమిషాలు NCERT / NPTEL లేదా freeCodeCamp తో ప్రాథమిక అంశాలు చదవండి.\n2. **తయారు చేయండి:** ఒక చిన్న ప్రాజెక్ట్ లేదా నోట్స్ GitHub లో సేవ్ చేయండి.\n3. **అవకాశాలు:** విద్యార్థి హ్యాకథాన్‌లు మరియు స్కాలర్‌షిప్ డెడ్‌లైన్‌లు చూడండి.`;
  } else if (specialist === 'Opportunity Agent') {
    const trackerTip = buildTrackerSuggestions(profile)[0];
    const trackedCount = Array.isArray(profile?.applications) ? profile.applications.length : 0;
    reply = `Hey ${name}! I asked **Opportunity Agent** to check options matching **${pathTitle}**${
      trackedCount > 0 ? ` (${trackedCount} tracked in Internships & Jobs)` : ''
    }.\n\nRight now for a ${
      isCollege ? 'college student' : 'Class 10 student'
    } in India, great starting opportunities include:\n- **Smart India Hackathon (SIH)** / **ATL Tinkerfest** for team building\n- **National Scholarship Portal (NSP)** & **INSPIRE** for science/merit funding\n- **Next tracker move:** ${trackerTip.title}\n\nOpen **4. Opportunities** or **6. Internships & Jobs** anytime!`;
  } else if (specialist === 'Learn Agent') {
    reply = `Hey ${name}! **Learn Agent** checked your profile for **${pathTitle}**.\n\nTo level up without expensive coaching:\n1. Focus on one core skill at a time (e.g. **${
      profile?.skills?.[0]?.name || 'Python Basics'
    }**).\n2. Take a 5-question quiz in **Learn + Build** to update your skill radar.\n3. Ship 1 small weekend project with a clear GitHub README.\n\nRemember: consistency beats cramming!`;
    proposal = {
      id: `chat-prop-${Date.now()}`,
      title: `Add 30-min daily practice for ${profile?.skills?.[0]?.name || 'Python Basics'}`,
      detail: 'Adds a focused daily learning task to your Weekly Action Plan.',
      whyThis: 'Recommended by Learn Agent based on your current skill gaps.',
    };
  } else if (specialist === 'Identity Agent') {
    reply = `Hey ${name}! **Identity Agent** reviewed your progress toward **${pathTitle}**.\n\nEven before college graduation, you can stand out by:\n- Keeping a clean 1-page resume listing real projects (even school science/coding builds!)\n- Writing a 3-line summary explaining *what problems you love solving*\n- Practicing a 5-question mock interview in the **Identity** tab.`;
  } else {
    reply = `Hi ${name}! **${specialist}** reviewed your ${
      isCollege ? 'college' : 'Class 10'
    } profile for **${pathTitle}** (${
      (profile?.completedMilestones || []).length
    } milestones completed).\n\nHere is your practical next move:\n- Keep your weekly study blocks light (30–45 mins) and hands-on using free resources like **NCERT, NPTEL, Khan Academy, and freeCodeCamp**.\n- Tick off your next Short-Term milestone in the **Roadmap** tab so I can adapt next week's plan for you!\n\nAsk me anything about streams (MPC/BiPC/MEC/CEC), exams, projects, or scholarships.`;
    proposal = {
      id: `chat-prop-${Date.now()}`,
      title: 'Focus this week on 1 milestone + 1 mini-project step',
      detail: 'Keeps your Weekly Action Plan realistic alongside school/college.',
      whyThis: `Tailored to your ${isCollege ? 'college' : 'Class 10'} schedule and ${pathTitle} goal.`,
    };
  }

  return { reply, proposal };
}

/**
 * Streams an orchestrator response over SSE, emitting routing, text chunk, and completion events.
 * @param {object} params Streaming parameters
 * @param {string} params.message Student message
 * @param {Array<{role: string, content: string}>} [params.history=[]] Recent chat turns
 * @param {object} [params.profile={}] Full student profile
 * @param {(event: string, data: object) => void} params.onEvent SSE event emitter callback
 * @returns {Promise<void>}
 */
export async function streamOrchestratorChat({ message, history = [], profile = {}, onEvent }) {
  const specialist = routeToSpecialist(message);
  onEvent('routing', {
    specialist,
    statusText: `${specialist} is working...`,
  });

  const client = getGeminiClient();
  const profileContext = formatProfileContext(profile);
  const recentHistory = history
    .slice(-MAX_CHAT_HISTORY_CONTEXT)
    .map((h) => `${h.role}: ${h.content}`)
    .join('\n');

  const systemInstruction = `You are the CareerOS Orchestrator ("AI Career Agent"), currently collaborating with **${specialist}** (${SPECIALIST_DESCRIPTIONS[specialist]}).
Rules:
1. Respond ENTIRELY in ${profile?.language || 'English'}.
2. Keep advice warm, specific, practical for India (mention free resources like NCERT, NPTEL, SWAYAM, Khan Academy, freeCodeCamp, Diksha), and easy for a 15-year-old to understand.
3. Personalize directly using the STUDENT PROFILE below (mention their name, chosen path, completed milestones, or skills naturally).
4. Never promise guaranteed admissions, ranks, or jobs. Keep responses concise (under 180 words) with bullet points.`;

  const fullPrompt = `${profileContext}

RECENT CONVERSATION:
${recentHistory}

STUDENT MESSAGE:
${message}`;

  if (client) {
    try {
      const stream = await createInteractionWithTimeout(client, {
        model: getGeminiFlashModel(),
        input: fullPrompt,
        system_instruction: systemInstruction,
        stream: true,
        store: false,
      });

      let fullText = '';
      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
          fullText += event.delta.text;
          onEvent('chunk', { text: event.delta.text });
        }
      }

      if (fullText.trim()) {
        onEvent('done', {
          specialist,
          mode: 'live',
          statusText: `${specialist} handled this`,
        });
        return;
      }
    } catch (err) {
      console.warn(
        '[Orchestrator Chat] Live streaming failed, using guided fallback:',
        err?.message
      );
    }
  }

  // Smooth simulated streaming fallback so UI streaming never breaks
  const { reply, proposal } = buildFallbackChatReply(message, specialist, profile);
  const words = reply.split(/(\s+)/);
  for (let i = 0; i < words.length; i += FALLBACK_STREAM_CHUNK_WORDS) {
    const chunk = words.slice(i, i + FALLBACK_STREAM_CHUNK_WORDS).join('');
    onEvent('chunk', { text: chunk });
    await new Promise((r) => setTimeout(r, FALLBACK_STREAM_DELAY_MS));
  }

  onEvent('done', {
    specialist,
    mode: 'fallback',
    statusText: `${specialist} handled this`,
    proposal,
  });
}
