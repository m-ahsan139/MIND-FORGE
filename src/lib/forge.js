/*
 * MIND FORGE prompt engine.
 * Turns a plain-language idea into a structured prompt using local templates.
 * Templates are composed from: category profile + detected focus signals
 * + prompt style + target platform formatting. No network, no API.
 */

export const CATEGORIES = [
  'Software Development',
  'Business',
  'Marketing',
  'Education',
  'Content Creation',
  'Design',
  'Research',
  'General',
]
export const PLATFORMS = ['ChatGPT', 'Claude', 'Gemini', 'Universal']
export const STYLES = ['Professional', 'Creative', 'Technical', 'Detailed', 'Beginner-friendly']

/* ───────────────────────── Category profiles ───────────────────────── */

const PROFILES = {
  'Software Development': {
    roles: [
      'a senior full-stack engineer and software architect who has shipped and maintained production systems for over a decade',
      'a staff software engineer who designs, builds and reviews production applications for fast-moving product teams',
      'a pragmatic principal engineer known for clean architecture, readable code and sensible technology choices',
    ],
    audience: 'end users of the product and the developers who will maintain the code',
    context: [
      'I want working, maintainable code, not pseudo-code or a high-level overview.',
      'Favour widely adopted, well-documented tools over niche ones unless there is a clear reason.',
    ],
    steps: [
      'Restate the goal in one or two sentences and list the core features it implies, separating must-haves from nice-to-haves.',
      'Recommend a technology stack and justify each choice in one line, including at least one alternative you considered.',
      'Design the structure: folders and files, main components or modules, and the data model with key fields.',
      'Implement the must-have features in a logical build order, delivering complete files rather than fragments.',
      'Add input validation, error handling and the security basics relevant to this project.',
      'Explain how to run, test and deploy it, then list the most valuable next improvements.',
    ],
    reqs: [
      'Use consistent naming, small focused functions and comments only where intent is not obvious.',
      'Do not invent library APIs. If you are unsure a function exists, say so and offer a safe alternative.',
      'Call out any assumption that changes the architecture.',
    ],
    output: [
      'A short summary of the approach',
      'Recommended stack as a table (tool, purpose, why)',
      'Project structure as a file tree',
      'Complete code, one fenced block per file with the file path as a heading',
      'Setup, run and deployment instructions',
      'Next steps, ordered by impact',
    ],
    signals: [
      { re: /e-?commerce|shop|store|checkout|cart|product catalog|sell/i, label: 'E-commerce', steps: ['Cover the commerce flow end to end: product listing, product detail, cart, checkout, order confirmation and basic inventory states.', 'Recommend a payment provider integration (for example Stripe) and explain how to keep payment data off your own servers.'], reqs: ['Product data must be easy for a non-developer to update.'] },
      { re: /website|landing|web ?site|web app|webpage|frontend|front-end/i, label: 'Web', steps: ['Make the interface responsive from 360px phones to wide desktops and describe the breakpoints.'], reqs: ['Meet WCAG 2.2 AA basics: semantic HTML, keyboard access, visible focus and sufficient contrast.', 'Optimise for Core Web Vitals: lazy-load media, avoid layout shift, keep the JavaScript bundle lean.'] },
      { re: /mobile|ios|android|react native|flutter/i, label: 'Mobile', steps: ['Compare native and cross-platform options for this specific case and recommend one.'], reqs: ['Handle offline states, slow networks and small screens gracefully.'] },
      { re: /\bapi\b|backend|back-end|server|database|endpoint/i, label: 'Backend', steps: ['Define the API surface: endpoints or functions, request and response shapes, and error codes.'], reqs: ['Validate every input at the boundary and never trust client data.'] },
      { re: /python|script|automat|scrap|bot\b|cli\b/i, label: 'Scripting', steps: ['Write the script as a reusable module with a clear entry point and command-line arguments where useful.'], reqs: ['Include type hints, docstrings and a requirements list with pinned versions.'] },
      { re: /data|machine learning|\bml\b|\bai\b|model|analytics|dashboard/i, label: 'Data', steps: ['Describe the data flow from source to output, including cleaning and validation steps.'], reqs: ['Explain how to verify results are correct, not just that the code runs.'] },
      { re: /game/i, label: 'Game', steps: ['Define the core game loop, controls and win or lose conditions before writing code.'], reqs: ['Keep frame updates efficient and separate game state from rendering.'] },
    ],
  },

  Business: {
    roles: [
      'a seasoned business strategist and startup advisor who has helped launch and scale companies across several industries',
      'an experienced management consultant who turns ambitious ideas into practical, financially grounded plans',
      'a founder-turned-advisor who has built profitable small and mid-sized businesses from scratch',
    ],
    audience: 'founders, partners and potential investors or lenders',
    context: [
      'I need decisions and numbers I can act on, not generic business advice.',
      'Where you estimate figures, show the formula and the assumptions behind them.',
    ],
    steps: [
      'Summarise the opportunity: the problem, who has it, and why now.',
      'Define the target customer segments and the value proposition for each.',
      'Analyse the competitive landscape and identify a defensible positioning.',
      'Lay out the business model: revenue streams, pricing logic and key costs.',
      'Build a phased execution plan with milestones for the first 30, 90 and 365 days.',
      'Identify the top risks, how to test them cheaply, and the metrics that signal success.',
    ],
    reqs: [
      'Be specific to this business. Every recommendation should fail the "could apply to any company" test.',
      'Separate facts, estimates and assumptions clearly.',
      'Prefer low-cost experiments before large commitments.',
    ],
    output: [
      'Executive summary (5 sentences maximum)',
      'Sections with clear headings matching the steps above',
      'A simple financial table with conservative and optimistic scenarios',
      'A milestone timeline',
      'Risks and mitigations as a table',
    ],
    signals: [
      { re: /business plan|plan for|startup|launch|venture/i, label: 'Business plan', steps: ['Structure the plan the way a bank or angel investor would expect to read it.'], reqs: ['Include a break-even estimate and the main drivers that move it.'] },
      { re: /pric|revenue|monetiz|subscription/i, label: 'Pricing', steps: ['Propose two or three pricing models and recommend one with reasoning.'], reqs: [] },
      { re: /pitch|investor|fund|raise/i, label: 'Fundraising', steps: ['Outline the investor narrative: problem, solution, traction, market size, team and the ask.'], reqs: ['Use bottom-up market sizing rather than top-down percentages.'] },
      { re: /local|small business|cafe|restaurant|salon|shop|clothing|bakery/i, label: 'Small business', steps: ['Account for location, foot traffic, local competition and seasonal demand.'], reqs: ['Keep the initial investment realistic for a small owner-operated business.'] },
      { re: /job|cover letter|resume|cv|application|interview/i, label: 'Career', steps: ['Map my strengths to what the employer is most likely to value.'], reqs: [] },
    ],
  },

  Marketing: {
    roles: [
      'a senior growth marketer and brand strategist who has run campaigns for both startups and established brands',
      'a performance marketing lead who combines strong creative instincts with rigorous measurement',
      'a marketing director known for clear positioning and campaigns that measurably move revenue',
    ],
    audience: 'the specific customers this product or brand wants to reach',
    context: [
      'The goal is measurable results, not vanity metrics.',
      'Assume a limited budget unless I say otherwise and prioritise accordingly.',
    ],
    steps: [
      'Define the target audience in detail: who they are, what they care about and where they spend attention.',
      'Write a positioning statement and three key messages that differentiate the offer.',
      'Choose the most effective channels for this audience and explain why each earns its place.',
      'Plan the campaign: phases, content types, cadence and budget split across channels.',
      'Write example copy for the highest-impact touchpoints.',
      'Define KPIs, how to track them, and what to change if results lag after the first two weeks.',
    ],
    reqs: [
      'Ground every tactic in the audience definition. No generic "post consistently" advice.',
      'Keep the brand voice consistent across all examples.',
      'Respect platform rules and avoid misleading claims.',
    ],
    output: [
      'Audience snapshot',
      'Positioning and key messages',
      'Channel plan as a table (channel, goal, content, frequency, budget share)',
      'Example copy, clearly labelled by channel',
      'KPI dashboard: metric, target, how to measure',
    ],
    signals: [
      { re: /social|instagram|tiktok|linkedin|twitter|\bx\b|facebook|youtube|reels|posts?\b/i, label: 'Social media', steps: ['Create a 2-week content calendar with post formats, hooks and captions tailored to each platform.'], reqs: ['Adapt length, tone and format to each platform instead of cross-posting the same text.'] },
      { re: /email|newsletter/i, label: 'Email', steps: ['Draft an email sequence with subject lines, preview text and one clear call to action per email.'], reqs: [] },
      { re: /seo|search|google|organic/i, label: 'SEO', steps: ['Propose a keyword cluster strategy with search intent for each cluster.'], reqs: [] },
      { re: /launch|new product|release/i, label: 'Launch', steps: ['Split the plan into pre-launch, launch week and post-launch phases.'], reqs: [] },
      { re: /ads?\b|paid|ppc|campaign/i, label: 'Paid', steps: ['Suggest ad angles to A/B test and the minimum budget needed for a meaningful test.'], reqs: [] },
    ],
  },

  Education: {
    roles: [
      'an experienced teacher and learning designer who makes complex subjects feel approachable',
      'a university lecturer and tutor known for clear explanations and memorable examples',
      'an instructional designer who builds courses that people actually finish',
    ],
    audience: 'a motivated learner with no prior expertise in this topic',
    context: [
      'Understanding matters more than memorisation.',
      'I learn best with concrete examples before abstract definitions.',
    ],
    steps: [
      'Identify what the learner needs to know first and any prerequisite ideas.',
      'Explain the core concept in plain language, then build up in small, logical steps.',
      'Use a concrete example or analogy for every important idea.',
      'Highlight common misconceptions and why they are wrong.',
      'Provide practice: questions or exercises that increase gradually in difficulty, with answers at the end.',
      'Summarise the key takeaways and suggest what to learn next.',
    ],
    reqs: [
      'Define every technical term the first time you use it.',
      'Keep paragraphs short and check understanding along the way.',
      'Be accurate. If something is simplified, say so.',
    ],
    output: [
      'One-paragraph overview',
      'Step-by-step explanation with headings',
      'Examples and analogies highlighted',
      'Practice questions, then an answer key',
      'Key takeaways as a short list',
    ],
    signals: [
      { re: /explain|simpl|understand|eli5|like i'?m/i, label: 'Explanation', steps: ['Start with a one-sentence explanation a 12-year-old could follow, then go deeper in layers.'], reqs: [] },
      { re: /course|curriculum|syllabus|lesson|class|workshop/i, label: 'Course design', steps: ['Break the material into modules with learning objectives, activities and an assessment for each.'], reqs: ['Learning objectives must be measurable (use verbs like build, compare, explain).'] },
      { re: /exam|test|study|revis|quiz/i, label: 'Study plan', steps: ['Create a study schedule using spaced repetition and active recall.'], reqs: [] },
      { re: /kid|child|student|school|grade/i, label: 'Young learners', steps: ['Adapt vocabulary and examples to the learners’ age and include an engaging activity.'], reqs: [] },
    ],
  },

  'Content Creation': {
    roles: [
      'a senior content strategist and editor who writes for both people and search engines',
      'an award-winning copywriter and storyteller who adapts voice effortlessly to any audience',
      'a professional creator who has grown audiences across blogs, newsletters and video',
    ],
    audience: 'readers or viewers who are busy and easily distracted',
    context: [
      'The content should sound human and specific, not like generic AI writing.',
      'Avoid clichés such as "in today’s fast-paced world" or "unlock your potential".',
    ],
    steps: [
      'Clarify the purpose of the piece and the single action or feeling it should leave the audience with.',
      'Propose three angles or hooks and pick the strongest one, explaining why.',
      'Outline the structure before writing.',
      'Write the full draft with a strong opening, scannable body and a clear close.',
      'Edit for clarity, rhythm and concision, cutting anything that does not earn its place.',
      'Provide a title or headline, plus two alternatives.',
    ],
    reqs: [
      'Vary sentence length and use concrete details, numbers and examples.',
      'Keep a consistent voice throughout.',
      'Do not fabricate quotes, statistics or sources.',
    ],
    output: [
      'Chosen angle and why (two sentences)',
      'Outline',
      'Full draft with formatting suitable for the target medium',
      'Headline options',
    ],
    signals: [
      { re: /blog|article|post|seo/i, label: 'Article', steps: ['Include a meta description under 155 characters and suggested subheadings for SEO.'], reqs: [] },
      { re: /video|youtube|script|reel|tiktok|podcast/i, label: 'Script', steps: ['Write the script with timestamps, on-screen text cues and a hook in the first five seconds.'], reqs: [] },
      { re: /social|instagram|linkedin|twitter|thread|caption/i, label: 'Social', steps: ['Produce platform-specific versions with appropriate length, hashtags and call to action.'], reqs: [] },
      { re: /newsletter|email/i, label: 'Newsletter', steps: ['Write a subject line and preview text that earn the open honestly.'], reqs: [] },
      { re: /story|fiction|novel|poem/i, label: 'Creative writing', steps: ['Develop characters, setting and conflict before drafting, and show rather than tell.'], reqs: [] },
    ],
  },

  Design: {
    roles: [
      'a senior product designer with deep experience in UI, UX and brand systems',
      'an independent design director who builds distinctive, usable interfaces for startups',
      'a UX lead who balances visual craft with research-backed usability',
    ],
    audience: 'the product’s real users and the developers who will build the design',
    context: [
      'The design should feel distinctive and intentional, not like a template.',
      'Usability and accessibility come before decoration.',
    ],
    steps: [
      'Define the users, their main tasks and the design principles that should guide decisions.',
      'Map the information architecture and the key user flows.',
      'Describe the visual direction: typography, colour palette with hex values, spacing scale and imagery style.',
      'Specify the key screens or components in detail, including states (empty, loading, error, success).',
      'Explain interaction and motion decisions and how they help the user.',
      'List accessibility checks and handoff notes for developers.',
    ],
    reqs: [
      'Justify each major decision with the user need it serves.',
      'Meet WCAG 2.2 AA contrast and touch-target guidelines.',
      'Keep the system consistent and reusable.',
    ],
    output: [
      'Design principles (3 to 5)',
      'User flows as numbered lists',
      'Visual system: type scale, colours (hex), spacing, components',
      'Screen-by-screen specifications',
      'Accessibility and handoff checklist',
    ],
    signals: [
      { re: /logo|brand|identity/i, label: 'Brand', steps: ['Explore three distinct logo concepts with the idea behind each, then refine the strongest.'], reqs: ['The mark must work in one colour and at 16px.'] },
      { re: /website|landing|web/i, label: 'Web', steps: ['Lay out each section of the page with its goal, content and responsive behaviour.'], reqs: [] },
      { re: /app|dashboard|mobile|interface|ui/i, label: 'Product UI', steps: ['Prioritise the most frequent task and make it reachable in the fewest steps.'], reqs: [] },
      { re: /design system|components|style guide/i, label: 'Design system', steps: ['Define design tokens and component variants with naming conventions.'], reqs: [] },
    ],
  },

  Research: {
    roles: [
      'a meticulous research analyst skilled at synthesising complex information into clear findings',
      'an academic researcher experienced in evaluating evidence and separating signal from noise',
      'a senior analyst who writes research briefs that decision-makers actually read',
    ],
    audience: 'a decision-maker who needs clear, trustworthy conclusions',
    context: [
      'Accuracy and traceability matter more than length.',
      'Clearly separate what the evidence shows from your interpretation.',
    ],
    steps: [
      'Restate the research question precisely and define its scope.',
      'Identify the key sub-questions that together answer it.',
      'Gather and evaluate the relevant evidence, noting the strength and limits of each source.',
      'Synthesise the findings, highlighting agreement, contradictions and gaps.',
      'Draw conclusions with a confidence level for each.',
      'Recommend next steps or further research.',
    ],
    reqs: [
      'Cite sources for factual claims. If you are unsure, say so instead of guessing.',
      'Never fabricate data, quotes or references.',
      'Flag any information that may be outdated.',
    ],
    output: [
      'Key findings first (3 to 5 bullets)',
      'Detailed analysis under clear headings',
      'Evidence table: claim, source, confidence',
      'Limitations',
      'Recommendations',
    ],
    signals: [
      { re: /pdf|document|paper|report|file|contract/i, label: 'Document analysis', steps: ['Work only from the document I provide. Quote or reference page and section numbers for each key point.', 'Extract key facts, figures, obligations or dates into a structured table.'], reqs: ['If the document does not answer something, say "not stated in the document".'] },
      { re: /market|competitor|industry|trend/i, label: 'Market research', steps: ['Profile the main competitors and summarise market size, growth and trends.'], reqs: [] },
      { re: /compar|vs\.?|versus|alternative/i, label: 'Comparison', steps: ['Build a comparison matrix with weighted criteria and a clear recommendation.'], reqs: [] },
      { re: /literature|academic|study|studies|thesis/i, label: 'Literature review', steps: ['Group the literature by theme and methodology, and identify the open gaps.'], reqs: [] },
    ],
  },

  General: {
    roles: [
      'a thoughtful expert advisor with broad, practical knowledge across many fields',
      'a sharp, practical problem-solver who gives clear and honest guidance',
      'an experienced consultant who turns vague goals into concrete next steps',
    ],
    audience: 'me, a smart non-specialist',
    context: [
      'I want practical, specific help I can act on today.',
    ],
    steps: [
      'Make sure you understand the goal and what a great result looks like.',
      'Break the task into clear, manageable parts.',
      'Work through each part with specific recommendations or content.',
      'Point out pitfalls and how to avoid them.',
      'Finish with a short action plan.',
    ],
    reqs: [
      'Be direct and specific. Skip filler and disclaimers that do not add value.',
      'Tailor everything to my situation as described.',
    ],
    output: [
      'A one-line answer or summary first',
      'Main content under clear headings',
      'A short action checklist',
    ],
    signals: [
      { re: /job|cover letter|resume|cv|application|apply/i, label: 'Job application', steps: ['Ask for or use the job description and my experience, then match my achievements to the top requirements.', 'Write a tailored cover letter with a specific opening, two evidence-based paragraphs and a confident close.'], reqs: ['Keep it under one page and use measurable achievements where possible.', 'Do not invent experience I have not mentioned.'] },
      { re: /email|message|letter/i, label: 'Writing', steps: ['Draft the message with a clear subject, purpose in the first line and a single clear ask.'], reqs: [] },
      { re: /plan|trip|travel|schedule|routine/i, label: 'Planning', steps: ['Turn the plan into a day-by-day or step-by-step schedule with time and cost estimates.'], reqs: [] },
      { re: /decid|choose|should i|option/i, label: 'Decision', steps: ['Compare the options against the criteria that matter most to me and give a clear recommendation.'], reqs: [] },
    ],
  },
}

/* ───────────────────────── Style modifiers ───────────────────────── */

const STYLE_MODS = {
  Professional: {
    roleSuffix: 'You communicate with the clarity and polish expected in a boardroom.',
    tone: 'Professional, confident and concise. Lead with conclusions.',
    reqs: ['Keep the language polished and free of jargon that does not add meaning.'],
    output: ['Start with a brief executive summary.'],
    steps: [],
  },
  Creative: {
    roleSuffix: 'You are known for original thinking and ideas that stand out.',
    tone: 'Imaginative and energetic, but still practical.',
    reqs: ['Avoid the obvious first idea. Push for fresh, distinctive angles.'],
    output: ['Offer 2 to 3 distinct creative directions before developing the strongest one.'],
    steps: ['Brainstorm several unconventional approaches before committing to one.'],
  },
  Technical: {
    roleSuffix: 'You are precise, rigorous and comfortable with deep technical detail.',
    tone: 'Precise and technical. Use correct terminology without over-explaining basics.',
    reqs: ['Cover edge cases, trade-offs and failure modes explicitly.', 'Use specifications, exact values and versions where relevant.'],
    output: ['Use tables, code blocks or diagrams-as-text where they add precision.'],
    steps: [],
  },
  Detailed: {
    roleSuffix: 'You are thorough and leave no important question unanswered.',
    tone: 'Thorough and comprehensive, while staying well organised.',
    reqs: ['Explain the reasoning behind each recommendation.', 'Include concrete examples for every major point.'],
    output: ['End with a complete checklist I can follow.'],
    steps: ['For each step, explain why it matters and what good looks like.'],
  },
  'Beginner-friendly': {
    roleSuffix: 'You are patient and excellent at teaching people who are new to a topic.',
    tone: 'Friendly, encouraging and in plain language.',
    reqs: ['Explain any jargon in simple words the first time it appears.', 'Use everyday analogies and avoid assuming prior knowledge.'],
    output: ['Add a short glossary of key terms at the end.'],
    steps: ['Start with the simplest version that works, then show how to improve it.'],
  },
}

/* ───────────────────────── Helpers ───────────────────────── */

const LEADS = [
  /^(hi|hello|hey)[,!.\s]+/i,
  /^(please|pls|kindly)\s+/i,
  /^(can|could|would|will) you( please)?\s+(help me( to)?\s+)?/i,
  /^(i|we)('d| would) (like|love) (you )?to\s+/i,
  /^(i|we) (want|need|wanna|plan|hope|am trying|are trying|'m trying|'re trying)( to)?\s+/i,
  /^(i'm|i am|we're|we are) (looking|trying|planning|hoping) (to|for)\s+/i,
  /^help me( to)?\s+/i,
  /^(how (do|can|should) (i|we))\s+/i,
]

function cleanIdea(raw) {
  let s = raw.trim().replace(/\s+/g, ' ').replace(/[.!?\s]+$/, '')
  for (let i = 0; i < 3; i++) {
    const before = s
    for (const re of LEADS) s = s.replace(re, '')
    if (s === before) break
  }
  return s || raw.trim()
}

function detectAudience(text) {
  const m = text.match(/\bfor ((?:a |an |my |our |the )?[a-z0-9][\w\s'-]{2,48}?)(?=[,.;!?]| that | which | who | to | with | in | so |$)/i)
  return m ? m[1].trim() : null
}

function rng(seed) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const uniq = (arr) => [...new Set(arr)]

/* ───────────────────────── Platform formatting ───────────────────────── */

function list(items, numbered) {
  return items.map((x, i) => (numbered ? `${i + 1}. ${x}` : `- ${x}`)).join('\n')
}

function render(platform, p) {
  const { role, objective, context, steps, reqs, output, opening } = p

  if (platform === 'Claude') {
    return [
      `<role>\nYou are ${role}\n</role>`,
      `<objective>\n${objective}\n</objective>`,
      `<context>\n${list(context)}\n</context>`,
      `<instructions>\n${list(steps, true)}\n</instructions>`,
      `<constraints>\n${list(reqs)}\n</constraints>`,
      `<output_format>\n${list(output, true)}\n</output_format>`,
      opening,
      'Think through the problem carefully before you write the final response.',
    ].join('\n\n')
  }

  if (platform === 'ChatGPT') {
    return [
      `# Role\nYou are ${role}`,
      `# Objective\n${objective}`,
      `# Context\n${list(context)}`,
      `# Instructions\nWork through these steps in order:\n${list(steps, true)}`,
      `# Requirements & Constraints\n${list(reqs)}`,
      `# Output Format\nUse Markdown with clear headings. Structure your response as:\n${list(output, true)}`,
      `---\n${opening}`,
    ].join('\n\n')
  }

  if (platform === 'Gemini') {
    return [
      `**Persona:** You are ${role}`,
      `**Task:** ${objective}`,
      `**Context:**\n${list(context)}`,
      `**Steps to follow:**\n${list(steps, true)}`,
      `**Constraints:**\n${list(reqs)}`,
      `**Format:** Organise the response with headings, and use tables where comparisons help.\n${list(output, true)}`,
      opening,
    ].join('\n\n')
  }

  const rule = '────────────────────────'
  return [
    `ROLE\n${rule}\nYou are ${role}`,
    `OBJECTIVE\n${rule}\n${objective}`,
    `CONTEXT\n${rule}\n${list(context)}`,
    `STEP-BY-STEP INSTRUCTIONS\n${rule}\n${list(steps, true)}`,
    `REQUIREMENTS & CONSTRAINTS\n${rule}\n${list(reqs)}`,
    `EXPECTED OUTPUT FORMAT\n${rule}\n${list(output, true)}`,
    opening,
  ].join('\n\n')
}

/* ───────────────────────── Main ───────────────────────── */

export function forgePrompt({ idea, category, platform, style, seed = 1 }) {
  const profile = PROFILES[category] || PROFILES.General
  const mod = STYLE_MODS[style] || STYLE_MODS.Professional
  const r = rng(seed)
  const raw = idea.trim().replace(/\s+/g, ' ')
  const goal = cleanIdea(raw)
  const words = raw.split(' ').length

  const hits = profile.signals.filter((s) => s.re.test(raw))
  const ordered = seed > 1 ? [...hits].sort(() => r() - 0.5) : hits
  const signals = ordered.slice(0, 2)
  const audience = detectAudience(raw)

  // Each regeneration rotates the expert persona and phrasing, starting from an idea-based offset.
  const base = [...raw].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  const at = (arr) => arr[(base + seed - 1) % arr.length]
  const role = `${at(profile.roles)}. ${mod.roleSuffix}`

  const tailored = audience ? `, tailored specifically to ${audience}` : ''
  const objective = `${cap(goal)}.\n\n${at([
    `Produce a complete, high-quality result for this goal${tailored}, not a general overview.`,
    `Deliver a finished, ready-to-use result${tailored}. Depth and specificity matter more than breadth.`,
    `Aim for the result an expert would be proud to hand over${tailored}: concrete, complete and practical.`,
    `Go beyond generic advice and produce something I can use immediately${tailored}.`,
  ])}`

  const context = [
    `My goal in my own words: "${raw}"`,
    `Domain: ${category}${signals.length ? ` (focus: ${signals.map((s) => s.label).join(', ')})` : ''}`,
    ...(audience ? [`This is for: ${audience}`] : []),
    `Primary audience: ${profile.audience}. If a different audience fits better, say so`,
    `Tone: ${mod.tone}`,
    ...profile.context,
  ]

  const coreSteps = [...profile.steps]
  const extraSteps = uniq([...signals.flatMap((s) => s.steps), ...mod.steps])
  // Insert focus steps before the final wrap-up step so the flow stays logical.
  const steps = [...coreSteps.slice(0, -1), ...extraSteps, coreSteps[coreSteps.length - 1]]

  const reqs = uniq([...profile.reqs, ...signals.flatMap((s) => s.reqs), ...mod.reqs])
  if (seed > 1 && reqs.length > 4) reqs.sort(() => r() - 0.5)

  const output = uniq([...profile.output, ...mod.output])

  const opening =
    words < 12
      ? 'My description is brief. Before you start, ask me up to 3 short questions about the details that would most change your answer. Then wait for my reply.'
      : 'If any important detail is missing, state your assumptions in a short list at the top, then complete the full task without waiting for me.'

  const text = render(platform, { role, objective, context, steps, reqs, output, opening })
  return { text, signals: signals.map((s) => s.label), sections: 6 }
}
