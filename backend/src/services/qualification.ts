interface QuestionnaireAnswers {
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

export function calculateQualificationScore(answers: QuestionnaireAnswers): number {
  let score = 0;

  // Employment type scoring (max 25 points)
  const employmentScores: Record<string, number> = {
    'employee': 25,
    'self_employed': 20,
    'business_owner': 22,
    'freelancer': 15,
    'retired': 18,
    'other': 10,
  };
  score += employmentScores[answers.financialProfile.employmentType] || 10;

  // Income scoring (max 25 points)
  const incomeScores: Record<string, number> = {
    'under_10000': 10,
    '10000_15000': 15,
    '15000_25000': 20,
    '25000_40000': 23,
    'over_40000': 25,
  };
  score += incomeScores[answers.financialProfile.grossMonthlyIncome] || 10;

  // Existing debt scoring (max 15 points - lower debt = higher score)
  const debtScores: Record<string, number> = {
    'none': 15,
    'low': 12,
    'moderate': 8,
    'high': 4,
  };
  score += debtScores[answers.financialProfile.existingDebts] || 8;

  // Timeline urgency scoring (max 15 points)
  const timelineScores: Record<string, number> = {
    'immediate': 15,
    '1_3_months': 13,
    '3_6_months': 10,
    '6_12_months': 7,
    'exploring': 5,
  };
  score += timelineScores[answers.propertyDetails.timeline] || 5;

  // Inquiry reason scoring (max 10 points)
  const reasonScores: Record<string, number> = {
    'purchase': 10,
    'refinance': 9,
    'upgrade': 8,
    'investment': 9,
    'other': 5,
  };
  score += reasonScores[answers.currentSituation.inquiryReason] || 5;

  // Completeness bonus (max 10 points)
  let completeness = 0;
  if (answers.contact.name) completeness += 2;
  if (answers.contact.phone) completeness += 3;
  if (answers.contact.email) completeness += 3;
  if (answers.contact.preferredTime) completeness += 2;
  score += completeness;

  return Math.min(score, 100);
}

export function getQualificationStatus(score: number): 'QUALIFIED' | 'PENDING' | 'DISQUALIFIED' {
  if (score >= 60) return 'QUALIFIED';
  if (score >= 40) return 'PENDING';
  return 'DISQUALIFIED';
}
