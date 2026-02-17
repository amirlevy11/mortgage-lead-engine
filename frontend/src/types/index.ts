export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'ADVISOR' | 'USER';
}

export interface QuestionnaireAnswers {
  currentSituation: {
    ownRentStatus: string;
    existingMortgage: boolean;
    inquiryReason: string;
  };
  financialProfile: {
    employmentType: string;
    grossMonthlyIncome: string;
    existingDebts: string;
  };
  propertyDetails: {
    propertyType: string;
    estimatedValue: string;
    timeline: string;
  };
  contact: {
    name: string;
    phone: string;
    email: string;
    preferredTime: string;
  };
}

export interface Questionnaire {
  id: string;
  userId: string | null;
  answers: QuestionnaireAnswers;
  score: number;
  status: 'PENDING' | 'COMPLETED' | 'QUALIFIED' | 'DISQUALIFIED';
  createdAt: string;
  user?: {
    name: string;
    email: string;
    phone: string | null;
  };
  lead?: Lead;
}

export interface Advisor {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  active: boolean;
  experienceYears: number;
  createdAt: string;
  _count?: {
    leads: number;
    feedbacks: number;
  };
}

export interface Lead {
  id: string;
  questionnaireId: string;
  advisorId: string | null;
  status: 'PENDING' | 'APPROVED' | 'SENT' | 'CONTACTED' | 'COMPLETED' | 'REJECTED';
  conversationDate: string | null;
  billable: boolean;
  amount: number;
  createdAt: string;
  questionnaire?: Questionnaire;
  advisor?: {
    name: string;
    email: string;
    phone?: string | null;
  };
  feedback?: Feedback;
}

export interface Feedback {
  id: string;
  leadId: string;
  advisorId: string;
  rating: number;
  notes: string | null;
  createdAt: string;
}

export interface DashboardStats {
  questionnaires: {
    total: number;
    byStatus: Record<string, number>;
  };
  leads: {
    total: number;
    byStatus: Record<string, number>;
  };
  advisors: {
    total: number;
    active: number;
  };
  billing: {
    totalBillable: number;
    billableLeads: number;
  };
  recentLeads: Lead[];
}
