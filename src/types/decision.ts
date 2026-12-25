export type AnalysisView = 'pros-cons' | 'comparison' | 'swot';

export type ImpactLevel = 'low' | 'medium' | 'high';

export type DecisionStatus = 'open' | 'decided';

export interface ProConItem {
  id: string;
  text: string;
  rationale: string;
  impact: ImpactLevel;
  source: 'ai' | 'user';
}

export interface OptionProsCons {
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface CriterionScore {
  score: number; // 1 to 5
  note: string;
}

export interface ComparisonCriterion {
  id: string;
  name: string;
  weight: number; // 1 to 5
  scores: Record<string, CriterionScore>;
}

export interface SwotItem {
  id: string;
  text: string;
  source: 'ai' | 'user';
}

export interface SwotSet {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export interface DecisionVerdict {
  recommendedOption: string;
  headline: string;
  rationale: string;
  biggestTradeoff: string;
  nextStep: string;
}

export interface FollowUpNote {
  id: string;
  question: string;
  answer: string;
  implication: string;
  createdAt: string;
}

export interface SavedDecision {
  id: string;
  title: string;
  question: string;
  context: string;
  summary: string;
  category: string;
  options: string[];
  preferredView: AnalysisView;
  prosConsByOption: Record<string, OptionProsCons>;
  comparison: ComparisonCriterion[];
  swotByOption: Record<string, SwotSet>;
  verdict: DecisionVerdict;
  followUps: FollowUpNote[];
  status: DecisionStatus;
  chosenOption?: string;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface DecisionTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  question: string;
  options: string[];
  context: string;
  preferredView: AnalysisView;
}

export interface RawAnalysisPayload {
  title?: string;
  summary?: string;
  category?: string;
  options?: string[];
  prosConsList?: Array<{
    optionName?: string;
    pros?: Array<{ text?: string; rationale?: string; impact?: string }>;
    cons?: Array<{ text?: string; rationale?: string; impact?: string }>;
  }>;
  comparisonCriteria?: Array<{
    name?: string;
    weight?: number;
    scores?: Array<{ optionName?: string; score?: number; note?: string }>;
  }>;
  swotList?: Array<{
    optionName?: string;
    strengths?: string[];
    weaknesses?: string[];
    opportunities?: string[];
    threats?: string[];
  }>;
  verdict?: {
    recommendedOption?: string;
    headline?: string;
    rationale?: string;
    biggestTradeoff?: string;
    nextStep?: string;
  };
}
