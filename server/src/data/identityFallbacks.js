export function getFallbackResumeAnalysis(profile, fileName = '', pastedText = '') {
  const pathTitle = profile?.chosenPath?.title || 'Bioinformatics & HealthTech AI';
  const isCollege = profile?.stage === 'college';
  const name = profile?.name || 'Student';
  const hasFile = Boolean(fileName);
  const wordCount = (pastedText || '').trim().split(/\s+/).filter(Boolean).length;

  const topSkills = Array.isArray(profile?.skills)
    ? profile.skills
        .slice(0, 3)
        .map((s) => s.name)
        .join(', ')
    : 'Python & problem solving';

  return {
    overallScore: hasFile || wordCount > 40 ? 74 : 64,
    headlineSuggestion: isCollege
      ? `${name} | Aspiring ${pathTitle} • Python, Projects & Problem Solving`
      : `${name} | Class 10 STEM Explorer • Passionate about ${pathTitle}`,
    linkedinAboutSuggestion: isCollege
      ? `I am an undergraduate builder focused on ${pathTitle}, sharpening hands-on skills across ${topSkills}. Outside coursework, I enjoy turning ideas into documented prototypes and collaborating in student hackathons while seeking impactful internship opportunities.`
      : `I am ${name}, a Class 10 student curious about ${pathTitle} and building practical projects step by step (${topSkills}). I love connecting school concepts with real-world problem solving through free learning resources, science competitions, and open-source mini-builds.`,
    strengths: [
      hasFile
        ? `Uploaded "${fileName}" cleanly in a readable format for review.`
        : 'Clear willingness to build a structured career profile early.',
      `Strong alignment with ${pathTitle} through your CareerOS interests and skills.`,
      isCollege
        ? 'Shows academic foundation ready to pair with live GitHub project links.'
        : 'Starting a student portfolio right after Class 10 puts you years ahead.',
    ],
    gaps: [
      'Missing measurable project outcomes (e.g., "Built X using Python to analyze Y").',
      'No clickable GitHub / portfolio / project demo links highlighted at the top.',
      isCollege
        ? 'Needs clearer keywords for internships (tools, frameworks, certifications).'
        : 'Add school science fairs, coding exercises, or NPTEL/freeCodeCamp certificates.',
    ],
    tailoredSuggestions: [
      {
        area: 'Top 2-Line Summary',
        suggestion: `Start with who you are and what problems you build for in ${pathTitle}.`,
        whyThis:
          'Mentors, scholarship panels, and recruiters scan the top 25% of a resume in 10 seconds.',
      },
      {
        area: 'Proof-of-Work Section',
        suggestion:
          'Feature 2 mini-projects from Learn + Build with problem, tools used, and 1 key result.',
        whyThis: `Projects validate your skills for ${pathTitle} even without prior job experience.`,
      },
      {
        area: 'Skills & Certifications',
        suggestion:
          'List verified skills from your quizzes plus free NPTEL / freeCodeCamp / Diksha certificates.',
        whyThis: 'Shows self-driven consistency beyond school or college marks.',
      },
    ],
    whyThisExplanation: `Evaluated specifically against entry expectations for ${pathTitle} at the ${
      isCollege ? 'college internship' : 'Class 10–11 student portfolio'
    } stage.`,
  };
}

export function getFallbackInterviewQuestions(profile) {
  const pathTitle = profile?.chosenPath?.title || 'Technology & Science';
  const isCollege = profile?.stage === 'college';

  return {
    interviewContext: isCollege
      ? `Internship / Entry-Role Mock Interview for ${pathTitle}`
      : `Student Fellowship / Hackathon / Scholarship Mock Interview for ${pathTitle}`,
    questions: [
      {
        id: 'iq-1',
        category: 'Introduction',
        question: `Tell me about yourself and why you are excited about ${pathTitle}.`,
        whatGoodLooksLike:
          'Mention your current class/year, 1-2 interests, and what sparked your curiosity.',
      },
      {
        id: 'iq-2',
        category: 'Project / Curiosity',
        question:
          'Describe one project, experiment, or problem you enjoyed working on—what did you learn?',
        whatGoodLooksLike:
          'Explain what you tried, what broke or surprised you, and how you solved it.',
      },
      {
        id: 'iq-3',
        category: 'Core Thinking',
        question: `If you had 1 weekend to build a tiny helpful tool for students related to ${pathTitle}, what would it do?`,
        whatGoodLooksLike: 'Pick one simple real-world problem and describe 2-3 clear steps.',
      },
      {
        id: 'iq-4',
        category: 'Resilience',
        question:
          'Tell me about a subject or technical topic you found tough at first—how did you handle it?',
        whatGoodLooksLike: 'Show honesty, how you asked for help or practiced, and what changed.',
      },
      {
        id: 'iq-5',
        category: 'Future Plan',
        question:
          'What is one skill you want to master in the next 3 months, and how will you learn it?',
        whatGoodLooksLike: 'Name a specific skill and a realistic weekly habit or free resource.',
      },
    ],
  };
}

export function getFallbackInterviewEvaluation(profile, qaList = []) {
  const pathTitle = profile?.chosenPath?.title || 'your target path';

  const perQuestionFeedback = qaList.map((item, idx) => {
    const ans = (item.answer || '').trim();
    const len = ans.split(/\s+/).filter(Boolean).length;
    const score = len >= 25 ? 8 : len >= 12 ? 7 : len >= 5 ? 6 : 4;

    return {
      id: item.id || `iq-${idx + 1}`,
      question: item.question,
      score,
      whatWorked:
        len >= 12
          ? 'Clear, direct response that connects your personal experience to the question.'
          : 'Good start—you got straight to the point.',
      howToImprove:
        len >= 20
          ? 'Add one concrete number, tool name, or specific outcome to make it even more memorable.'
          : 'Try expanding to 2–3 sentences using the "Situation → Action → Result" pattern.',
      sampleBetterAnswer: `In my recent practice for ${pathTitle}, I started by exploring a small problem step by step using free resources, tested my solution, and documented what I learned on GitHub.`,
    };
  });

  const avg = perQuestionFeedback.length
    ? Math.round(
        (perQuestionFeedback.reduce((sum, f) => sum + f.score, 0) /
          (perQuestionFeedback.length * 10)) *
          100
      )
    : 70;

  return {
    overallScore: avg,
    readinessBadge:
      avg >= 80 ? 'Interview Ready' : avg >= 65 ? 'Strong Potential' : 'Growing Confidence',
    summaryFeedback: `Nice effort! Your answers show genuine curiosity for ${pathTitle}. Adding concrete mini-project examples will take your score above 85%.`,
    whyThisExplanation:
      'Scored across clarity, specificity, curiosity, and alignment with your chosen career path.',
    perQuestionFeedback,
  };
}
