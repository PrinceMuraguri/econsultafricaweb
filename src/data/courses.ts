// Single source of truth for the Econsult Africa course portfolio.
// Homepage cards, the /courses page, course landing pages, the footer and SEO all read from here.

export type CourseSlug =
  | "gikuyu-online-classes"
  | "economics-made-fun"
  | "ai-for-work"
  | "monitoring-and-evaluation";

export type CourseStatus = "available" | "in-development";

export interface Course {
  slug: CourseSlug;
  name: string;
  tagline: string;
  status: CourseStatus;
  description: string;
  /** In-site landing page */
  path: string;
  /** Live learning platform, only for courses that are available today */
  platformUrl?: string;
  cardCta: string;
}

export const GIKUYU_PLATFORM_URL = "https://gikuyuonlineclasses.com/";

export const courses: Course[] = [
  {
    slug: "gikuyu-online-classes",
    name: "Gĩkũyũ Online Classes",
    tagline: "Learn Gĩkũyũ, one strand at a time.",
    status: "available",
    description:
      "A structured, interactive language-learning platform designed to help beginners and more experienced learners build their Gĩkũyũ skills through lessons, exercises, games and practical learning resources.",
    path: "/courses/gikuyu-online-classes",
    platformUrl: GIKUYU_PLATFORM_URL,
    cardCta: "Explore Gĩkũyũ Online Classes",
  },
  {
    slug: "economics-made-fun",
    name: "Economics Made Fun",
    tagline: "Economics made accessible, engaging and relevant to everyday life.",
    status: "in-development",
    description:
      "Explore how economies work, understand markets and economic policy, and discover the ideas shaping decisions across Africa and the world.",
    path: "/courses/economics-made-fun",
    cardCta: "Explore the Course",
  },
  {
    slug: "ai-for-work",
    name: "AI for Work",
    tagline: "Move from AI curiosity to AI capability.",
    status: "in-development",
    description:
      "Learn how to use artificial intelligence to improve everyday work, analyse information, redesign workflows and build practical AI skills while maintaining professional judgment and responsible use.",
    path: "/courses/ai-for-work",
    cardCta: "Explore the Course",
  },
  {
    slug: "monitoring-and-evaluation",
    name: "Monitoring & Evaluation",
    tagline: "Design stronger programmes, measure results and use evidence.",
    status: "in-development",
    description:
      "Learn how Theory of Change connects programme activities to outcomes and impact, and how monitoring, research and evaluation help organisations understand what works, why and under what conditions.",
    path: "/courses/monitoring-and-evaluation",
    cardCta: "Explore the Course",
  },
];

export const getCourse = (slug: CourseSlug): Course => courses.find((c) => c.slug === slug)!;

/** Link used by "Register Your Interest" buttons: the Contact page records the enquiry. */
export const interestLink = (course: Course) => `/contact?interest=${encodeURIComponent(course.name)}`;

export const gikuyuStages = [
  "First Sounds",
  "Nouns and Their Families",
  "The Verb Machine",
  "Whose, Which and Where",
  "If, Must and the N Family",
  "The Remaining Noun Families",
  "Shaping Verbs",
  "Colour and Emphasis",
  "Never, Not Yet and the Wisdom of Elders",
];

export const gikuyuFeatures = [
  { title: "Lessons", text: "Structured lesson pages that build the language step by step, from first sounds and greetings to verbs, stories and proverbs." },
  { title: "Exercises", text: "Practice exercises that are marked instantly, so you know what you have understood and what to revisit." },
  { title: "Educational games", text: "Language games that turn vocabulary and grammar practice into something you want to come back to." },
  { title: "Progress tracking", text: "Follow your own learning journey and pick up where you left off, at your own pace." },
  { title: "The learning handbook", text: "A companion handbook that brings the course material together as a reference you can keep." },
];

export const economicsTopics = [
  { title: "How economies work", text: "Growth, jobs, prices and the moving parts of a national economy, explained without the jargon." },
  { title: "Inflation, interest rates and monetary policy", text: "Why prices rise, what central banks do about it, and how those decisions reach your pocket." },
  { title: "Fiscal policy and public finance", text: "Budgets, taxation, borrowing and debt, and what they mean for households and businesses." },
  { title: "Markets, trade and economic development", text: "How countries trade, why some economies grow faster than others, and what drives development." },
  { title: "Financial markets and economic behaviour", text: "How people, firms and investors make decisions, and how markets turn those decisions into prices." },
  { title: "Prediction markets, forecasting and expectations", text: "How collective expectations are formed and measured, and why they matter for what happens next." },
];

export const aiModules = [
  { title: "AI Essentials", text: "Understand AI, machine learning, generative AI, language models, multimodal AI and the difference between assistants and agents." },
  { title: "Thinking With AI", text: "Learn effective prompting, context-setting, structured instructions, iteration and verification." },
  { title: "AI as Your Work Assistant", text: "Apply AI to writing, research, meetings, presentations, analysis and workplace communication." },
  { title: "AI + Your Data", text: "Work with documents, spreadsheets, organisational information and research while maintaining appropriate safeguards." },
  { title: "AI Agents & Delegation", text: "Understand agentic AI, tool use, task delegation, multi-step execution and human oversight." },
  { title: "AI Workflow Lab", text: "Map real work processes, identify opportunities for AI and redesign workflows around value, feasibility and risk." },
  { title: "Responsible AI", text: "Understand accuracy, hallucinations, bias, privacy, confidentiality, intellectual property and accountability." },
];

export const meThemes = [
  { title: "Programme logic and problem definition", text: "Understanding problems, interventions and intended results before anything is measured." },
  { title: "Theory of Change and causal pathways", text: "Developing a Theory of Change and mapping how activities are expected to lead to change." },
  { title: "Assumptions, risks and mechanisms", text: "Identifying the assumptions, risks and mechanisms of change that a programme depends on." },
  { title: "Outcomes, indicators and measurement", text: "Defining outputs, intermediate outcomes and final outcomes, and developing indicators and measurement frameworks." },
  { title: "Monitoring and implementation fidelity", text: "Tracking whether a programme is being delivered as designed, and diagnosing implementation challenges." },
  { title: "Process and impact evaluation", text: "Understanding how monitoring, process evaluation and impact evaluation answer different questions." },
  { title: "Evidence, learning and programme adaptation", text: "Using evidence to improve programmes, and learning and adapting based on results." },
];

export const programmeLogic = ["Problem", "Intervention", "Outputs", "Intermediate Outcomes", "Final Outcomes", "Impact"];

export const meAudiences = [
  "NGOs",
  "Foundations",
  "Government",
  "Development programmes",
  "Social enterprises",
  "Organisations investing in interventions",
];
