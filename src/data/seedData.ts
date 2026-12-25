import type { DecisionTemplate, SavedDecision } from '../types/decision';

export const SEED_DECISIONS: SavedDecision[] = [
  {
    id: 'sample-job-offer',
    title: 'Staff Engineer Role vs. Founding Product Lead',
    question: 'Should I stay at my stable public company as a Staff Engineer or join a Series A team as Founding Product Lead?',
    context: '18 months of cash runway saved, hoping to grow into executive leadership over the next 3–5 years without burning out.',
    summary:
      'A classic trade-off between compounding equity and architectural predictability versus broad ownership, speed, and upside variance.',
    category: 'Career',
    options: ['Stay as Staff Engineer', 'Join Series A Team'],
    preferredView: 'comparison',
    prosConsByOption: {
      'Stay as Staff Engineer': {
        pros: [
          {
            id: 'sp-1',
            text: 'Predictable liquid compensation and benefits',
            rationale: 'Annual RSU vesting and 401k match de-risks near-term housing and family plans.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'sp-2',
            text: 'Mature engineering standards and deep mentorship',
            rationale: 'Exposure to large-scale distributed reliability and strong peer review.',
            impact: 'medium',
            source: 'ai',
          },
          {
            id: 'sp-3',
            text: 'Sustainable 40-hour pace',
            rationale: 'More time for energy recovery, reading, and personal projects.',
            impact: 'medium',
            source: 'ai',
          },
        ],
        cons: [
          {
            id: 'sc-1',
            text: 'Slower path to executive scope',
            rationale: 'Director and VP layers are already filled; influence relies on multi-quarter consensus.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'sc-2',
            text: 'Narrower ownership across product strategy',
            rationale: 'Business and customer discovery remain owned primarily by dedicated PM groups.',
            impact: 'medium',
            source: 'ai',
          },
        ],
      },
      'Join Series A Team': {
        pros: [
          {
            id: 'jp-1',
            text: 'Immediate end-to-end leadership scope',
            rationale: 'Direct seat in roadmap, hiring, and customer conversations from week one.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'jp-2',
            text: 'Asymmetric equity upside',
            rationale: 'Meaningful early-stage stake if the company reaches Series C or acquisition.',
            impact: 'medium',
            source: 'ai',
          },
          {
            id: 'jp-3',
            text: 'Rapid feedback loops',
            rationale: 'Ship decisions in days rather than quarterly planning cycles.',
            impact: 'medium',
            source: 'ai',
          },
        ],
        cons: [
          {
            id: 'jc-1',
            text: 'Higher risk of illiquid equity and role churn',
            rationale: 'Most Series A ventures pivot significantly or stall before a liquidity event.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'jc-2',
            text: 'Sustained context switching and hours',
            rationale: 'Early-stage leadership blends recruiting, customer calls, and incident triage.',
            impact: 'high',
            source: 'ai',
          },
        ],
      },
    },
    comparison: [
      {
        id: 'crit-career-1',
        name: 'Leadership growth speed',
        weight: 5,
        scores: {
          'Stay as Staff Engineer': { score: 2, note: 'Incremental influence via tech specs' },
          'Join Series A Team': { score: 5, note: 'Direct ownership of product and hiring' },
        },
      },
      {
        id: 'crit-career-2',
        name: 'Financial stability',
        weight: 4,
        scores: {
          'Stay as Staff Engineer': { score: 5, note: 'Liquid equity and low variance' },
          'Join Series A Team': { score: 2, note: 'Lower base plus illiquid options' },
        },
      },
      {
        id: 'crit-career-3',
        name: 'Work-life sustainability',
        weight: 4,
        scores: {
          'Stay as Staff Engineer': { score: 4, note: 'Clear boundaries and backup coverage' },
          'Join Series A Team': { score: 2, note: 'High urgency through product-market fit' },
        },
      },
      {
        id: 'crit-career-4',
        name: 'Daily craft enjoyment',
        weight: 3,
        scores: {
          'Stay as Staff Engineer': { score: 3, note: 'Deep technical focus, slower shipping' },
          'Join Series A Team': { score: 4, note: 'Broad agency and close user feedback' },
        },
      },
      {
        id: 'crit-career-5',
        name: 'Career optionality in 3 years',
        weight: 4,
        scores: {
          'Stay as Staff Engineer': { score: 4, note: 'Strong brand on resume' },
          'Join Series A Team': { score: 4, note: 'Executive narrative even if company exits modestly' },
        },
      },
    ],
    swotByOption: {
      'Stay as Staff Engineer': {
        strengths: [
          { id: 'sw-s1', text: 'Guaranteed cash flow and vested equity schedule', source: 'ai' },
          { id: 'sw-s2', text: 'Deep institutional trust with current leadership', source: 'ai' },
        ],
        weaknesses: [
          { id: 'sw-w1', text: 'Heavy process overhead slows decision velocity', source: 'ai' },
          { id: 'sw-w2', text: 'Limited exposure to P&L and go-to-market decisions', source: 'ai' },
        ],
        opportunities: [
          { id: 'sw-o1', text: 'Negotiate a Principal-track charter over the next two cycles', source: 'ai' },
          { id: 'sw-o2', text: 'Advise startups on the side to build executive pattern recognition', source: 'ai' },
        ],
        threats: [
          { id: 'sw-t1', text: 'Risk of plateauing in a comfort zone for 24+ months', source: 'ai' },
          { id: 'sw-t2', text: 'Organizational reshuffles diluting current team scope', source: 'ai' },
        ],
      },
      'Join Series A Team': {
        strengths: [
          { id: 'jw-s1', text: 'Direct executive mandate from day one', source: 'ai' },
          { id: 'jw-s2', text: 'Small high-trust team aligned around fast shipping', source: 'ai' },
        ],
        weaknesses: [
          { id: 'jw-w1', text: 'Lower base salary requires leaning on savings buffer', source: 'ai' },
          { id: 'jw-w2', text: 'Minimal operational infrastructure or dedicated support staff', source: 'ai' },
        ],
        opportunities: [
          { id: 'jw-o1', text: 'Grow into VP of Product as the team doubles after Series B', source: 'ai' },
          { id: 'jw-o2', text: 'Build a tight founder and investor network for future ventures', source: 'ai' },
        ],
        threats: [
          { id: 'jw-t1', text: 'Runway compression if enterprise sales cycles lengthen', source: 'ai' },
          { id: 'jw-t2', text: 'Chronic burnout from unclear boundaries during fundraising', source: 'ai' },
        ],
      },
    },
    verdict: {
      recommendedOption: 'Join Series A Team',
      headline: 'Join the Series A team—if your runway check passes',
      rationale:
        'With 18 months of personal runway saved and a stated goal of reaching executive scope within five years, the Series A role compresses a decade of cross-functional exposure into 24 months. Financial downside is bounded because your Staff-level credential remains transferable.',
      biggestTradeoff: 'Trading predictable hours and liquid stock for accelerated leadership scope.',
      nextStep:
        'Ask the founders for current net burn, remaining runway months, and the last three lost customer deals before signing.',
    },
    followUps: [],
    status: 'open',
    createdAt: '2026-12-18T14:20:00.000Z',
    updatedAt: '2026-12-21T09:15:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-rent-buy',
    title: 'Rent Two More Years vs. Buy a Condo',
    question: 'Should I keep renting my flexible 1-bedroom or buy a 2-bedroom condo in the same neighborhood?',
    context: 'Down payment is ready. Roughly 60% confident I will stay in the same city for the next 5 years.',
    summary:
      'Because the break-even horizon on closing costs and HOA fees sits near five years, flexibility carries unusual financial value right now.',
    category: 'Housing',
    options: ['Keep Renting', 'Buy the Condo'],
    preferredView: 'pros-cons',
    prosConsByOption: {
      'Keep Renting': {
        pros: [
          {
            id: 'rp-1',
            text: 'Zero transaction friction if life plans shift',
            rationale: 'Avoids 6–8% round-trip agent and closing costs on a shorter stay.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'rp-2',
            text: 'Predictable monthly ceiling with no repair shocks',
            rationale: 'HVAC, roof, and special assessments stay the landlord’s responsibility.',
            impact: 'medium',
            source: 'ai',
          },
          {
            id: 'rp-3',
            text: 'Down payment continues compounding in diversified liquid assets',
            rationale: 'Retains emergency liquidity and broader market exposure.',
            impact: 'medium',
            source: 'ai',
          },
        ],
        cons: [
          {
            id: 'rc-1',
            text: 'Exposure to annual lease renewal increases',
            rationale: 'Housing costs can drift up steadily over five years.',
            impact: 'medium',
            source: 'ai',
          },
          {
            id: 'rc-2',
            text: 'Limited ability to customize the living space',
            rationale: 'No built-in office upgrades or kitchen renovation equity.',
            impact: 'low',
            source: 'ai',
          },
        ],
      },
      'Buy the Condo': {
        pros: [
          {
            id: 'bp-1',
            text: 'Long-term principal and interest stability',
            rationale: 'Fixes the core mortgage payment against local rent inflation.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'bp-2',
            text: 'Extra bedroom improves daily remote-work comfort',
            rationale: 'Separates workspace from living quarters cleanly.',
            impact: 'medium',
            source: 'ai',
          },
        ],
        cons: [
          {
            id: 'bc-1',
            text: 'High break-even risk if moving before year 5',
            rationale: 'Closing fees plus early amortization tilt heavily toward interest.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'bc-2',
            text: 'HOA dues and surprise special assessments',
            rationale: 'Shared building reserves can shift unpredictably.',
            impact: 'high',
            source: 'ai',
          },
        ],
      },
    },
    comparison: [
      {
        id: 'crit-house-1',
        name: 'Flexibility to relocate',
        weight: 5,
        scores: {
          'Keep Renting': { score: 5, note: '30–60 day exit at lease end' },
          'Buy the Condo': { score: 2, note: 'High selling costs or landlord duties' },
        },
      },
      {
        id: 'crit-house-2',
        name: '5-year total cost efficiency',
        weight: 4,
        scores: {
          'Keep Renting': { score: 4, note: 'Invested down payment offsets rent' },
          'Buy the Condo': { score: 3, note: 'Depends on appreciation and HOA trend' },
        },
      },
      {
        id: 'crit-house-3',
        name: 'Daily quality of space',
        weight: 3,
        scores: {
          'Keep Renting': { score: 3, note: 'Smaller footprint, familiar block' },
          'Buy the Condo': { score: 4, note: 'Dedicated second room and permanence' },
        },
      },
      {
        id: 'crit-house-4',
        name: 'Maintenance peace of mind',
        weight: 3,
        scores: {
          'Keep Renting': { score: 5, note: 'Single maintenance ticket handles issues' },
          'Buy the Condo': { score: 3, note: 'Interior repairs and HOA governance' },
        },
      },
    ],
    swotByOption: {
      'Keep Renting': {
        strengths: [
          { id: 'kr-s1', text: 'Full liquidity retained in flexible investments', source: 'ai' },
          { id: 'kr-s2', text: 'Low administrative burden and zero closing drag', source: 'ai' },
        ],
        weaknesses: [
          { id: 'kr-w1', text: 'No leveraged exposure to local property appreciation', source: 'ai' },
          { id: 'kr-w2', text: 'Less living space for working from home', source: 'ai' },
        ],
        opportunities: [
          { id: 'kr-o1', text: 'Upgrade to a larger rental if extra space matters most', source: 'ai' },
          { id: 'kr-o2', text: 'Buy with higher conviction once 5+ year location certainty rises', source: 'ai' },
        ],
        threats: [
          { id: 'kr-t1', text: 'Sharp neighborhood rent spikes on renewal', source: 'ai' },
          { id: 'kr-t2', text: 'Rising interest rates pricing out preferred units later', source: 'ai' },
        ],
      },
      'Buy the Condo': {
        strengths: [
          { id: 'bc-s1', text: 'Forced savings through steady principal paydown', source: 'ai' },
          { id: 'bc-s2', text: 'Security of tenure and freedom to remodel', source: 'ai' },
        ],
        weaknesses: [
          { id: 'bc-w1', text: 'Concentrates net worth in a single local asset', source: 'ai' },
          { id: 'bc-w2', text: 'HOA fees never stop even after payoff', source: 'ai' },
        ],
        opportunities: [
          { id: 'bc-o1', text: 'Refinance if mortgage rates drop meaningfully', source: 'ai' },
          { id: 'bc-o2', text: 'Rent out the unit if HOA bylaws allow future mobility', source: 'ai' },
        ],
        threats: [
          { id: 'bc-t1', text: 'Deferred building maintenance leading to special assessments', source: 'ai' },
          { id: 'bc-t2', text: 'Forced sale during a flat local market cycle', source: 'ai' },
        ],
      },
    },
    verdict: {
      recommendedOption: 'Keep Renting',
      headline: 'Keep renting until city certainty reaches 80%+',
      rationale:
        'At 60% certainty of staying five years, paying condo closing costs and taking on HOA risk gives away valuable optionality. Keeping your capital liquid protects your upside if your career or personal life pulls you elsewhere.',
      biggestTradeoff: 'Foregoing ownership stability and a second room today to avoid transaction loss later.',
      nextStep: 'Inspect the condo’s last 3 years of HOA reserve studies and compare against renting a 2-bedroom nearby.',
    },
    followUps: [],
    status: 'open',
    createdAt: '2026-12-10T18:05:00.000Z',
    updatedAt: '2026-12-15T11:30:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-build-buy',
    title: 'Build Internal Billing vs. Adopt Managed Platform',
    question: 'Should our 12-person SaaS team build a custom billing engine or adopt a managed subscription platform?',
    context: 'Launching usage-based pricing next quarter. Engineering bandwidth is tight with two core product milestones ahead.',
    summary:
      'Custom billing delivers long-term fee savings only if your team can afford recurring tax, proration, and compliance upkeep over the next year.',
    category: 'Product & Engineering',
    options: ['Build In-House', 'Adopt Managed Platform'],
    preferredView: 'swot',
    prosConsByOption: {
      'Build In-House': {
        pros: [
          {
            id: 'bi-p1',
            text: 'No recurring percentage-of-revenue platform fee',
            rationale: 'Saves meaningful margin once ARR passes several million.',
            impact: 'medium',
            source: 'ai',
          },
          {
            id: 'bi-p2',
            text: 'Complete control over invoice schemas and edge cases',
            rationale: 'Zero vendor constraints on bespoke enterprise contracts.',
            impact: 'medium',
            source: 'ai',
          },
        ],
        cons: [
          {
            id: 'bi-c1',
            text: 'Pulls two engineers off core product for 8–12 weeks',
            rationale: 'Directly delays the roadmap driving customer acquisition.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'bi-c2',
            text: 'Ongoing tax, proration, and dunning edge cases',
            rationale: 'Billing bugs erode customer trust rapidly and consume silent maintenance time.',
            impact: 'high',
            source: 'ai',
          },
        ],
      },
      'Adopt Managed Platform': {
        pros: [
          {
            id: 'am-p1',
            text: 'Ships usage-based pricing in 2–3 weeks',
            rationale: 'Preserves engineering focus on features customers actually buy for.',
            impact: 'high',
            source: 'ai',
          },
          {
            id: 'am-p2',
            text: 'Battle-tested webhooks, retries, and tax hooks',
            rationale: 'Reduces silent revenue leakage from failed renewals.',
            impact: 'high',
            source: 'ai',
          },
        ],
        cons: [
          {
            id: 'am-c1',
            text: 'Ongoing revenue-share fees',
            rationale: 'Margin drag grows noticeably at higher scale.',
            impact: 'medium',
            source: 'ai',
          },
          {
            id: 'am-c2',
            text: 'Migration effort if switching later',
            rationale: 'Requires keeping customer identifiers cleanly abstracted.',
            impact: 'low',
            source: 'ai',
          },
        ],
      },
    },
    comparison: [
      {
        id: 'crit-bb-1',
        name: 'Time to market',
        weight: 5,
        scores: {
          'Build In-House': { score: 2, note: '2–3 months before production confidence' },
          'Adopt Managed Platform': { score: 5, note: 'Live within 2–3 weeks' },
        },
      },
      {
        id: 'crit-bb-2',
        name: 'Maintenance burden',
        weight: 5,
        scores: {
          'Build In-House': { score: 2, note: 'Permanent tax and proration ownership' },
          'Adopt Managed Platform': { score: 4, note: 'Handled upstream by vendor' },
        },
      },
      {
        id: 'crit-bb-3',
        name: '3-year unit economics',
        weight: 3,
        scores: {
          'Build In-House': { score: 4, note: 'Lower marginal fee at high ARR' },
          'Adopt Managed Platform': { score: 3, note: 'Predictable but scales with revenue' },
        },
      },
      {
        id: 'crit-bb-4',
        name: 'Flexibility for custom deals',
        weight: 3,
        scores: {
          'Build In-House': { score: 5, note: 'Unconstrained internal data model' },
          'Adopt Managed Platform': { score: 3, note: 'Covers 90% of standard patterns' },
        },
      },
    ],
    swotByOption: {
      'Build In-House': {
        strengths: [
          { id: 'bh-s1', text: 'Zero external revenue share once built', source: 'ai' },
          { id: 'bh-s2', text: 'Full data ownership inside core database', source: 'ai' },
        ],
        weaknesses: [
          { id: 'bh-w1', text: 'High opportunity cost on a 12-person team', source: 'ai' },
          { id: 'bh-w2', text: 'Easy to underestimate dunning, refunds, and VAT rules', source: 'ai' },
        ],
        opportunities: [
          { id: 'bh-o1', text: 'Tailor ultra-specific metered tiers for flagship customers', source: 'ai' },
        ],
        threats: [
          { id: 'bh-t1', text: 'Missing next quarter’s usage pricing launch window', source: 'ai' },
          { id: 'bh-t2', text: 'Double-billing incident damaging brand credibility', source: 'ai' },
        ],
      },
      'Adopt Managed Platform': {
        strengths: [
          { id: 'mp-s1', text: 'Fast launch protects core product roadmap', source: 'ai' },
          { id: 'mp-s2', text: 'Built-in invoice compliance and retry workflows', source: 'ai' },
        ],
        weaknesses: [
          { id: 'mp-w1', text: 'Per-transaction fee reduces gross margin slightly', source: 'ai' },
          { id: 'mp-w2', text: 'Vendor roadmap controls future feature timing', source: 'ai' },
        ],
        opportunities: [
          { id: 'mp-o1', text: 'Iterate on pricing experiments rapidly without rewrites', source: 'ai' },
          { id: 'mp-o2', text: 'Revisit in-house build once ARR clearly justifies the team cost', source: 'ai' },
        ],
        threats: [
          { id: 'mp-t1', text: 'Future vendor pricing changes increasing switching pressure', source: 'ai' },
        ],
      },
    },
    verdict: {
      recommendedOption: 'Adopt Managed Platform',
      headline: 'Adopt a managed platform behind a thin internal wrapper',
      rationale:
        'For a 12-person team shipping two core milestones, spending a quarter building billing infrastructure delays revenue validation. Wrapping the vendor behind your own small entitlement interface keeps exit costs low if scale justifies building later.',
      biggestTradeoff: 'Paying a modest fee per dollar earned to protect engineering focus today.',
      nextStep: 'Run a 3-day sandbox spike modeling your trickiest usage-based invoice before committing.',
    },
    followUps: [],
    status: 'decided',
    chosenOption: 'Adopt Managed Platform',
    createdAt: '2026-12-03T10:45:00.000Z',
    updatedAt: '2026-12-05T16:10:00.000Z',
    isSample: true,
  },
];

export const DECISION_TEMPLATES: DecisionTemplate[] = [
  {
    id: 'tpl-job-offer',
    title: 'Compare Two Job Offers',
    category: 'Career',
    description: 'Weigh cash, equity variance, leadership growth, manager quality, and daily energy.',
    question: 'Which job offer should I accept for the next 3 years?',
    options: ['Offer A (Larger Company)', 'Offer B (Growth Stage)'],
    context: 'Prioritize skill growth, healthy pace, and transferable credentials.',
    preferredView: 'comparison',
  },
  {
    id: 'tpl-rent-buy',
    title: 'Rent vs. Buy a Home',
    category: 'Housing',
    description: 'Balance liquidity, closing costs, HOA exposure, and neighborhood flexibility.',
    question: 'Should I continue renting or buy a home in my current city?',
    options: ['Continue Renting', 'Buy a Home'],
    context: 'Consider 5-year horizon, maintenance buffer, and interest rates.',
    preferredView: 'pros-cons',
  },
  {
    id: 'tpl-build-buy',
    title: 'Build vs. Buy Software',
    category: 'Product & Engineering',
    description: 'Evaluate engineering opportunity cost, ongoing maintenance, and vendor lock-in.',
    question: 'Should our team build this capability in-house or buy a managed tool?',
    options: ['Build In-House', 'Buy Managed Tool'],
    context: 'Small engineering team with tight roadmap commitments next quarter.',
    preferredView: 'swot',
  },
  {
    id: 'tpl-relocate',
    title: 'Relocate to a New City',
    category: 'Lifestyle',
    description: 'Compare career density, cost of living, proximity to family, and daily commute.',
    question: 'Should I move to a new city or stay where my current network lives?',
    options: ['Move to New City', 'Stay Put'],
    context: 'Weigh long-term community, outdoor access, and career momentum.',
    preferredView: 'pros-cons',
  },
  {
    id: 'tpl-grad-school',
    title: 'Grad School vs. Keep Working',
    category: 'Education',
    description: 'Weigh tuition and foregone salary against credential value and network access.',
    question: 'Should I pause my career for a graduate degree or keep gaining field experience?',
    options: ['Attend Grad School', 'Keep Working'],
    context: 'Factor in debt tolerance, target industry, and part-time alternatives.',
    preferredView: 'comparison',
  },
  {
    id: 'tpl-go-solo',
    title: 'Solo Launch vs. Raise with Co-founder',
    category: 'Strategy',
    description: 'Map control, execution speed, burn rate, and complementary skill coverage.',
    question: 'Should I bootstrap this product solo or partner with a co-founder and raise seed capital?',
    options: ['Bootstrap Solo', 'Co-founder + Seed Round'],
    context: 'Seeking sustainable profitability without losing ownership too early.',
    preferredView: 'swot',
  },
];
