import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { formatProfileContext, runStructuredAgent } from '../config/gemini.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SAMPLE_FILE = path.resolve(__dirname, '../../data/sampleOpportunities.json');

const OPPORTUNITY_SYSTEM_INSTRUCTION = `You are the Opportunity Agent inside CareerOS, helping students in India find REAL, UPCOMING hackathons, internships, scholarships, and workshops.
Rules:
1. Use Google Search grounding to verify real, active programs in India (or global remote programs open to Indians).
2. NEVER invent fake URLs or fake events. Every opportunity MUST include a real official sourceUrl.
3. Today's date is ${new Date().toISOString().slice(0, 10)}. Prefer upcoming deadlines in YYYY-MM-DD format.
4. Respond in the student's chosen language (${'English / Hindi / Telugu'}) for titles/summaries/whyThis while keeping official program names recognizable.
5. Return ONLY valid JSON matching the schema.`;

const OPPORTUNITIES_SCHEMA = {
  type: 'object',
  properties: {
    searchSummary: { type: 'string' },
    opportunities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          category: {
            type: 'string',
            enum: ['Hackathon', 'Internship', 'Scholarship', 'Workshop'],
          },
          title: { type: 'string' },
          organizer: { type: 'string' },
          eligibility: { type: 'string' },
          deadline: { type: 'string', description: 'YYYY-MM-DD format' },
          matchScore: { type: 'integer' },
          sourceUrl: { type: 'string' },
          summary: { type: 'string' },
          whyThis: { type: 'string' },
        },
        required: [
          'id',
          'category',
          'title',
          'organizer',
          'eligibility',
          'deadline',
          'matchScore',
          'sourceUrl',
          'summary',
          'whyThis',
        ],
      },
    },
  },
  required: ['searchSummary', 'opportunities'],
};

function loadSampleOpportunities(profile, categoryFilter = 'All') {
  let rawList = [];
  try {
    rawList = JSON.parse(fs.readFileSync(SAMPLE_FILE, 'utf8'));
  } catch {
    rawList = [];
  }

  const stage = profile?.stage === 'college' ? 'college' : 'class10';
  let filtered = rawList.filter((item) => !item.stages || item.stages.includes(stage));
  if (categoryFilter && categoryFilter !== 'All') {
    filtered = filtered.filter(
      (item) => item.category.toLowerCase() === categoryFilter.toLowerCase()
    );
  }
  if (filtered.length === 0) filtered = rawList.slice(0, 4);

  return {
    isFallbackSample: true,
    searchSummary: `Showing labelled sample opportunities dataset for ${
      stage === 'college' ? 'College students' : 'Class 10 students'
    } in India (live Google Search fallback).`,
    opportunities: filtered.map(({ stages: _s, ...rest }) => rest),
  };
}

/**
 * Searches for upcoming Indian hackathons, internships, scholarships, and workshops using
 * Gemini Google Search grounding, falling back to a labelled sample JSON dataset on failure.
 * @param {object} profile Full student profile
 * @param {string} [categoryFilter='All'] Category filter ('All' | 'Hackathon' | 'Internship' | 'Scholarship' | 'Workshop')
 * @returns {Promise<{data: object, meta: object}>} Grounded or fallback opportunities payload
 */
export async function runOpportunityAgent(profile, categoryFilter = 'All') {
  const today = new Date().toISOString().slice(0, 10);
  const prompt = `${formatProfileContext(profile)}

TODAY'S DATE: ${today}
CATEGORY FILTER: ${categoryFilter}

Use Google Search to find 5 real, currently relevant upcoming hackathons, internships, scholarships, or workshops in India (or remote global programs open to Indian students) tailored to this student's stage (${
    profile?.stage === 'college' ? 'College' : 'Class 10'
  }) and chosen path (${profile?.chosenPath?.title || 'STEM & Technology'}).
Include official sourceUrl, eligibility, YYYY-MM-DD deadline, matchScore (60-99), summary, and whyThis in ${
    profile?.language || 'English'
  }.`;

  const result = await runStructuredAgent({
    agentName: 'Opportunity Agent',
    systemInstruction: OPPORTUNITY_SYSTEM_INSTRUCTION,
    prompt,
    schema: OPPORTUNITIES_SCHEMA,
    tools: [{ type: 'google_search' }],
    fallbackFactory: () => loadSampleOpportunities(profile, categoryFilter),
  });

  // Extract grounding sources if live search returned google_search_result steps
  const groundingUrls = [];
  if (result.interaction?.steps) {
    for (const step of result.interaction.steps) {
      if (step.type === 'google_search_result' && Array.isArray(step.results)) {
        for (const r of step.results) {
          if (r.url) groundingUrls.push({ title: r.title || r.url, url: r.url });
        }
      }
    }
  }

  return {
    ...result,
    data: {
      ...result.data,
      isFallbackSample: result.meta?.mode === 'fallback' || Boolean(result.data?.isFallbackSample),
      groundingSources: groundingUrls,
    },
  };
}
