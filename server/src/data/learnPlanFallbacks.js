export function getFallbackSevenDayPlan(profile, skillName) {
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
