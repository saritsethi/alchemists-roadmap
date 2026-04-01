export interface GuestData {
  id: string;
  name: string;
  title: string;
  company: string;
  bio: string;
  fatefulInsight: string;
  specialty: string;
  imageUrl: string | null;
  relevanceScore?: number;
  episodeContext: string;
  episodeUrl?: string;
  industries: string[];
  roles: string[];
  maturities: string[];
}

export const GUESTS: GuestData[] = [
  {
    id: "andrew-chen",
    name: "Andrew Chen",
    title: "General Partner",
    company: "Andreessen Horowitz",
    bio: "Andrew Chen is a general partner at a16z, where he invests in consumer and marketplace companies. Former growth leader at Uber, he coined many of the growth hacking frameworks used by Silicon Valley's fastest-scaling companies.",
    fatefulInsight: "The best growth loops are invisible to the user but unavoidable in the data.",
    specialty: "Growth & Virality",
    imageUrl: null,
    episodeContext: "Andrew discussed how AI is transforming growth loops, enabling hyper-personalization at scale, and why every company needs to treat AI adoption as a growth lever rather than a cost center. He shared frameworks for identifying which parts of the growth funnel can be automated first with the highest ROI.",
    episodeUrl: "https://www.lennysnewsletter.com/p/the-most-important-thing-in-growth",
    industries: ["Technology", "Media", "Retail", "Professional Services"],
    roles: ["CEO/Founder", "Marketing & Growth", "Individual Contributor"],
    maturities: ["Experimenting", "Have some tools", "Actively scaling"],
  },
  {
    id: "claire-vo",
    name: "Claire Vo",
    title: "Chief Product Officer",
    company: "LaunchDarkly",
    bio: "Claire Vo is CPO at LaunchDarkly and a seasoned product leader. She advocates for AI-native product development and has pioneered thinking on how to build products that incorporate AI as a core capability, not a feature.",
    fatefulInsight: "AI doesn't replace product thinking — it amplifies the cost of bad product thinking.",
    specialty: "AI-Native Product Strategy",
    imageUrl: null,
    episodeContext: "Claire shared her framework for integrating AI into product roadmaps without losing the human element. She emphasized the importance of AI literacy across the entire product team, not just engineering, and how to measure the impact of AI features on core product metrics.",
    episodeUrl: "https://www.lennysnewsletter.com/p/how-to-build-ai-products",
    industries: ["Technology", "Professional Services", "Finance"],
    roles: ["CEO/Founder", "IT & Engineering", "Individual Contributor"],
    maturities: ["Have some tools", "Actively scaling"],
  },
  {
    id: "shreyas-doshi",
    name: "Shreyas Doshi",
    title: "Former Product Lead",
    company: "Stripe, Twitter, Google",
    bio: "Shreyas Doshi is one of the most respected product thinkers in tech, having led product at Stripe, Twitter, and Google. He now advises on product strategy and has become a leading voice on AI's impact on product and organizational design.",
    fatefulInsight: "Most AI failures are not AI failures — they are clarity failures dressed in machine learning.",
    specialty: "Product Strategy & Organizational Design",
    imageUrl: null,
    episodeContext: "Shreyas explored how AI is changing the product manager's role, why most AI initiatives fail due to poorly defined success metrics, and his framework for 'LNO' (Leverage, Neutral, Overhead) applied to AI adoption decisions. He shared concrete playbooks for getting executive buy-in on AI transformation.",
    episodeUrl: "https://www.lennysnewsletter.com/p/shreyas-doshi-on-ai-product-strategy",
    industries: ["Technology", "Finance", "Media", "Professional Services"],
    roles: ["CEO/Founder", "IT & Engineering", "Operations Lead"],
    maturities: ["Never started", "Experimenting", "Have some tools"],
  },
  {
    id: "lenny-rachitsky",
    name: "Lenny Rachitsky",
    title: "Author & Advisor",
    company: "Lenny's Newsletter",
    bio: "Lenny Rachitsky is the author of Lenny's Newsletter, the largest product management newsletter with over 750,000 subscribers. Former product lead at Airbnb, he advises the world's fastest-growing companies on product strategy.",
    fatefulInsight: "The companies winning with AI right now are not the ones with the best models — they're the ones with the clearest problem statements.",
    specialty: "Product-Led Growth",
    imageUrl: null,
    episodeContext: "Lenny shared findings from surveying hundreds of product leaders about AI adoption, identifying the top patterns in companies that successfully deploy AI versus those that struggle. He highlighted the critical role of product managers in bridging AI capabilities with user needs.",
    episodeUrl: "https://www.lennysnewsletter.com",
    industries: ["Technology", "Media", "Retail", "Education"],
    roles: ["CEO/Founder", "Marketing & Growth", "Individual Contributor"],
    maturities: ["Never started", "Experimenting"],
  },
  {
    id: "elena-verna",
    name: "Elena Verna",
    title: "Growth Advisor",
    company: "Amplitude, Miro, SurveyMonkey",
    bio: "Elena Verna is a growth executive and advisor who has led growth at Amplitude, Miro, and SurveyMonkey. She is the leading expert on product-led growth and B2B self-serve models, and now focuses on how AI is reshaping growth strategies.",
    fatefulInsight: "Self-serve AI tools are the new product-led growth motion — your AI feature is also your acquisition channel.",
    specialty: "Product-Led Growth & Self-Serve",
    imageUrl: null,
    episodeContext: "Elena discussed how AI tools are fundamentally changing B2B go-to-market strategies, enabling self-serve motions that were previously impossible. She shared her framework for embedding AI features that create habit formation and reduce churn, particularly for SMB and mid-market companies.",
    episodeUrl: "https://www.lennysnewsletter.com/p/elena-verna-on-growth",
    industries: ["Technology", "Professional Services", "Retail", "Education"],
    roles: ["CEO/Founder", "Marketing & Growth", "Operations Lead"],
    maturities: ["Experimenting", "Have some tools", "Actively scaling"],
  },
  {
    id: "sarah-guo",
    name: "Sarah Guo",
    title: "Founder & General Partner",
    company: "Conviction",
    bio: "Sarah Guo is the founder of Conviction, an AI-focused venture firm. Former partner at Greylock, she has invested in dozens of AI companies and is one of the foremost thinkers on AI's transformative impact on enterprise software.",
    fatefulInsight: "Every company is now an AI company — the question is whether they know it yet.",
    specialty: "AI Strategy & Enterprise Transformation",
    imageUrl: null,
    episodeContext: "Sarah provided a comprehensive view of where enterprise AI adoption is heading over the next 3 years, which industries are being disrupted fastest, and the key capabilities companies need to build now versus buy. She was particularly insightful on the risk of moving too slowly versus too fast.",
    episodeUrl: "https://www.lennysnewsletter.com/p/sarah-guo-on-enterprise-ai",
    industries: ["Finance", "Healthcare", "Manufacturing", "Professional Services"],
    roles: ["CEO/Founder", "IT & Engineering", "Operations Lead"],
    maturities: ["Never started", "Experimenting", "Have some tools"],
  },
  {
    id: "adam-nash",
    name: "Adam Nash",
    title: "CEO",
    company: "Daffy",
    bio: "Adam Nash is CEO of Daffy and a veteran Silicon Valley executive. Former President & CEO of Wealthfront, he has deep expertise in financial services technology and is a vocal advocate for responsible AI adoption in regulated industries.",
    fatefulInsight: "In regulated industries, your AI strategy must lead with compliance, not apologize for it.",
    specialty: "FinTech & Regulated Industry AI",
    imageUrl: null,
    episodeContext: "Adam shared a detailed playbook for AI adoption in regulated industries, including how to work with legal and compliance teams proactively rather than reactively, which AI use cases have the clearest regulatory path, and how to build trust with customers when deploying AI in sensitive contexts like finance and healthcare.",
    episodeUrl: "https://www.lennysnewsletter.com/p/adam-nash-fintech-ai",
    industries: ["Finance", "Healthcare", "Professional Services"],
    roles: ["CEO/Founder", "IT & Engineering", "Operations Lead"],
    maturities: ["Never started", "Experimenting"],
  },
  {
    id: "ravi-mehta",
    name: "Ravi Mehta",
    title: "Former Chief Product Officer",
    company: "Tripadvisor",
    bio: "Ravi Mehta is a product leader and coach who served as CPO at Tripadvisor and held senior product roles at Facebook and Robinhood. He specializes in helping organizations build the product and AI capabilities needed to compete in the next decade.",
    fatefulInsight: "AI literacy is not a technical skill — it is the new business literacy, and it starts with leadership.",
    specialty: "AI Literacy & Organizational Capability Building",
    imageUrl: null,
    episodeContext: "Ravi detailed his framework for building AI literacy across an entire organization, not just the technical teams. He shared how to run AI workshops, which metrics to track for organizational AI readiness, and how leaders can model the behavior change they want to see in their teams.",
    episodeUrl: "https://www.lennysnewsletter.com/p/ravi-mehta-ai-literacy",
    industries: ["Retail", "Media", "Professional Services", "Education"],
    roles: ["CEO/Founder", "Operations Lead", "Marketing & Growth"],
    maturities: ["Never started", "Experimenting"],
  },
  {
    id: "kevin-weil",
    name: "Kevin Weil",
    title: "Chief Product Officer",
    company: "OpenAI",
    bio: "Kevin Weil is CPO at OpenAI, where he leads the product strategy for the world's most advanced AI models and products. Previously CPO at Instagram and Planet Labs, he has a track record of scaling products to hundreds of millions of users.",
    fatefulInsight: "The bottleneck to AI value is not the model — it is the imagination of the people deploying it.",
    specialty: "AI Product Development & Platform Strategy",
    imageUrl: null,
    episodeContext: "Kevin discussed OpenAI's product philosophy, how enterprises should think about building on top of foundation models versus building their own, the key mistakes companies make in AI deployment, and what the next wave of AI capabilities will unlock for businesses in every industry.",
    episodeUrl: "https://www.lennysnewsletter.com/p/kevin-weil-openai-cpo",
    industries: ["Technology", "Media", "Professional Services", "Retail"],
    roles: ["CEO/Founder", "IT & Engineering"],
    maturities: ["Have some tools", "Actively scaling"],
  },
  {
    id: "francoise-brougher",
    name: "Francoise Brougher",
    title: "Former COO",
    company: "Pinterest",
    bio: "Francoise Brougher is a veteran operator who served as COO at Pinterest and Business Lead at Square. She is an expert in operational excellence, scaling global teams, and is now focused on how AI is transforming the COO function and back-office operations.",
    fatefulInsight: "Operational AI is the unsexy revolution that will deliver 10x more business value than any consumer-facing AI feature.",
    specialty: "Operations & Back-Office Automation",
    imageUrl: null,
    episodeContext: "Francoise laid out a compelling case for starting AI adoption in operations rather than customer-facing products, sharing her framework for identifying the 'automation dividend' in any organization. She covered how to sequence operational AI projects, manage the change management challenge, and measure ROI on ops automation.",
    episodeUrl: "https://www.lennysnewsletter.com/p/francoise-brougher-operational-ai",
    industries: ["Manufacturing", "Retail", "Professional Services", "Healthcare"],
    roles: ["CEO/Founder", "Operations Lead", "IT & Engineering"],
    maturities: ["Never started", "Experimenting", "Have some tools"],
  },
  {
    id: "gokul-rajaram",
    name: "Gokul Rajaram",
    title: "Board Member & Advisor",
    company: "Coinbase, Pinterest, The Trade Desk",
    bio: "Gokul Rajaram is a prolific advisor and board member at Coinbase, Pinterest, and The Trade Desk. Former Product Director at Facebook Ads and Square, he is an expert on AI-driven advertising and marketplace economics.",
    fatefulInsight: "AI in marketing is not about replacing creativity — it is about redirecting creativity toward higher-order problems.",
    specialty: "Marketing AI & Ad Tech",
    imageUrl: null,
    episodeContext: "Gokul explored how AI is transforming performance marketing, creative testing, and audience targeting. He shared his view on which marketing functions will be fully automated, which will be AI-augmented, and which require irreducibly human judgment, along with a framework for restructuring marketing teams for the AI era.",
    episodeUrl: "https://www.lennysnewsletter.com/p/gokul-rajaram-marketing-ai",
    industries: ["Retail", "Media", "Technology"],
    roles: ["CEO/Founder", "Marketing & Growth"],
    maturities: ["Experimenting", "Have some tools", "Actively scaling"],
  },
  {
    id: "jason-warner",
    name: "Jason Warner",
    title: "Former CTO",
    company: "GitHub",
    bio: "Jason Warner is the former CTO of GitHub and a managing director at Redpoint Ventures. He oversaw GitHub Copilot's launch and is one of the world's foremost experts on AI in developer tooling and engineering productivity.",
    fatefulInsight: "The ROI of AI coding tools is not measured in lines of code — it is measured in the problems your engineers finally have time to solve.",
    specialty: "Developer Productivity & Engineering AI",
    imageUrl: null,
    episodeContext: "Jason provided a deep-dive into how engineering organizations should adopt AI coding tools, the organizational changes required to maximize their impact, and how to measure engineering productivity in an AI-augmented world. He also discussed the emerging category of AI-native development and what it means for software engineering careers.",
    episodeUrl: "https://www.lennysnewsletter.com/p/jason-warner-github-copilot",
    industries: ["Technology", "Finance", "Healthcare"],
    roles: ["IT & Engineering", "CEO/Founder"],
    maturities: ["Experimenting", "Have some tools", "Actively scaling"],
  },
];

export function getGuestById(id: string): GuestData | undefined {
  return GUESTS.find((g) => g.id === id);
}

export function rankGuestsForPersona(persona: {
  role: string;
  industry: string;
  aiMaturity: string;
}): GuestData[] {
  return GUESTS.map((guest) => {
    let score = 0;
    if (guest.industries.some((i) => i.toLowerCase().includes(persona.industry.toLowerCase()) || persona.industry.toLowerCase().includes(i.toLowerCase()))) score += 3;
    if (guest.roles.some((r) => r.toLowerCase().includes(persona.role.toLowerCase()) || persona.role.toLowerCase().includes(r.toLowerCase()))) score += 2;
    if (guest.maturities.some((m) => m.toLowerCase().includes(persona.aiMaturity.toLowerCase()) || persona.aiMaturity.toLowerCase().includes(m.toLowerCase()))) score += 1;
    return { ...guest, relevanceScore: Math.min(score / 6, 1) };
  }).sort((a, b) => b.relevanceScore - a.relevanceScore);
}
