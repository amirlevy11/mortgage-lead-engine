import { useState, useEffect } from 'react';
import { Eye, Phone, Mail, CheckCircle, X as XIcon } from 'lucide-react';
import { api } from '../../utils/api';
import { Lead } from '../../types';

const statusLabels: Record<string, string> = {
  PENDING: 'ממתין',
  APPROVED: 'אושר',
  SENT: 'נשלח',
  CONTACTED: 'נוצר קשר',
  COMPLETED: 'הושלם',
  REJECTED: 'נדחה',
};

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  SENT: 'bg-purple-100 text-purple-800',
  CONTACTED: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-green-200 text-green-900',
  REJECTED: 'bg-red-100 text-red-800',
};

const labelMaps = {
  inquiryReason: {
    purchase: 'רכישת דירה',
    refinance: 'מיחזור משכנתא',
    upgrade: 'שדרוג דירה',
    investment: 'נכס להשקעה',
  },
  employmentType: {
    employee: 'שכיר',
    self_employed: 'עצמאי',
    business_owner: 'בעל עסק',
    freelancer: 'פרילנסר',
    retired: 'פנסיונר',
    other: 'אחר',
  },
  propertyType: {
    apartment: 'דירה',
    penthouse: 'פנטהאוז',
    house: 'בית פרטי',
    duplex: 'דופלקס',
    garden_apartment: 'דירת גן',
    other: 'אחר',
  },
  timeline: {
    immediate: 'מיידי',
    '1_3_months': '1-3 חודשים',
    '3_6_months': '3-6 חודשים',
    '6_12_months': '6-12 חודשים',
    exploring: 'רק בודק',
  },
  preferredTime: {
    morning: 'בוקר (9:00-12:00)',
    noon: 'צהריים (12:00-15:00)',
    afternoon: 'אחה"צ (15:00-18:00)',
    evening: 'ערב (18:00-21:00)',
    anytime: 'כל זמן',
  },
};

export default function MyLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    fetchLeads();
  }, [statusFilter]);

  const fetchLeads = async () => {
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const response = await api.get(`/leads/my-leads${params}`);
      setLeads(response.data);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (leadId: string, status: string) => {
    try {
      await api.patch(`/leads/${leadId}`, { status });
      fetchLeads();
      if (selectedLead?.id === leadId) {
        setSelectedLead({ ...selectedLead, status: status as Lead['status'] });
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-secondary-900">הלידים שלי</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">כל הסטטוסים</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4">
        {leads.map((lead) => (
          <div key={lead.id} className="card">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-bold text-lg">{lead.questionnaire?.user?.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs ${statusColors[lead.status]}`}>
                    {statusLabels[lead.status]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-secondary-600 mb-3">
                  <span className="flex items-center gap-1">
                    <Phone size={16} />
                    <span dir="ltr">{lead.questionnaire?.user?.phone}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail size={16} />
                    <span dir="ltr">{lead.questionnaire?.user?.email}</span>
                  </span>
                </div>
                {lead.questionnaire?.answers && (
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="px-2 py-1 bg-secondary-100 rounded">
                      {labelMaps.inquiryReason[lead.questionnaire.answers.currentSituation.inquiryReason as keyof typeof labelMaps.inquiryReason] || lead.questionnaire.answers.currentSituation.inquiryReason}
                    </span>
                    <span className="px-2 py-1 bg-secondary-100 rounded">
                      {labelMaps.propertyType[lead.questionnaire.answers.propertyDetails.propertyType as keyof typeof labelMaps.propertyType] || lead.questionnaire.answers.propertyDetails.propertyType}
                    </span>
                    <span className="px-2 py-1 bg-secondary-100 rounded">
                      {labelMaps.timeline[lead.questionnaire.answers.propertyDetails.timeline as keyof typeof labelMaps.timeline] || lead.questionnaire.answers.propertyDetails.timeline}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedLead(lead)}
                  className="p-2 text-secondary-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  title="צפייה בפרטים"
                >
                  <Eye size={20} />
                </button>
                {(lead.status === 'SENT' || lead.status === 'APPROVED') && (
                  <button
                    onClick={() => updateStatus(lead.id, 'CONTACTED')}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="סמן כנוצר קשר"
                  >
                    <CheckCircle size={20} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {leads.length === 0 && (
        <div className="text-center py-12 text-secondary-500">
          לא נמצאו לידים
        </div>
      )}

      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-secondary-200 flex justify-between items-center">
              <h2 className="text-xl font-bold">פרטי הליד</h2>
              <button
                onClick={() => setSelectedLead(null)}
                className="text-secondary-500 hover:text-secondary-700"
              >
                <XIcon size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Contact Info */}
              <div>
                <h3 className="font-bold text-secondary-900 mb-3">פרטי התקשרות</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-secondary-500 text-sm">שם</p>
                    <p className="font-medium">{selectedLead.questionnaire?.user?.name}</p>
                  </div>
                  <div>
                    <p className="text-secondary-500 text-sm">טלפון</p>
                    <p className="font-medium" dir="ltr">{selectedLead.questionnaire?.user?.phone}</p>
                  </div>
                  <div>
                    <p className="text-secondary-500 text-sm">אימייל</p>
                    <p className="font-medium" dir="ltr">{selectedLead.questionnaire?.user?.email}</p>
                  </div>
                  <div>
                    <p className="text-secondary-500 text-sm">זמן מועדף</p>
                    <p className="font-medium">
                      {labelMaps.preferredTime[selectedLead.questionnaire?.answers?.contact?.preferredTime as keyof typeof labelMaps.preferredTime] || '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Questionnaire Details */}
              {selectedLead.questionnaire?.answers && (
                <>
                  <div className="border-t border-secondary-200 pt-4">
                    <h3 className="font-bold text-secondary-900 mb-3">פרטי הפנייה</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-secondary-500 text-sm">סיבת פנייה</p>
                        <p className="font-medium">
                          {labelMaps.inquiryReason[selectedLead.questionnaire.answers.currentSituation.inquiryReason as keyof typeof labelMaps.inquiryReason]}
                        </p>
                      </div>
                      <div>
                        <p className="text-secondary-500 text-sm">סוג תעסוקה</p>
                        <p className="font-medium">
                          {labelMaps.employmentType[selectedLead.questionnaire.answers.financialProfile.employmentType as keyof typeof labelMaps.employmentType]}
                        </p>
                      </div>
                      <div>
                        <p className="text-secondary-500 text-sm">סוג נכס</p>
                        <p className="font-medium">
                          {labelMaps.propertyType[selectedLead.questionnaire.answers.propertyDetails.propertyType as keyof typeof labelMaps.propertyType]}
                        </p>
                      </div>
                      <div>
                        <p className="text-secondary-500 text-sm">לוח זמנים</p>
                        <p className="font-medium">
                          {labelMaps.timeline[selectedLead.questionnaire.answers.propertyDetails.timeline as keyof typeof labelMaps.timeline]}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-secondary-200 pt-4">
                    <h3 className="font-bold text-secondary-900 mb-3">פרטים נוספים</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-secondary-500 text-sm">משכנתא קיימת</p>
                        <p className="font-medium">
                          {selectedLead.questionnaire.answers.currentSituation.existingMortgage ? 'כן' : 'לא'}
                        </p>
                      </div>
                      <div>
                        <p className="text-secondary-500 text-sm">ניקוד</p>
                        <p className="font-medium">{selectedLead.questionnaire.score}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-secondary-200">
                {(selectedLead.status === 'SENT' || selectedLead.status === 'APPROVED') && (
                  <button
                    onClick={() => updateStatus(selectedLead.id, 'CONTACTED')}
                    className="btn-primary flex items-center gap-2"
                  >
                    <CheckCircle size={18} />
                    סמן כנוצר קשר
                  </button>
                )}
                {selectedLead.status === 'CONTACTED' && !selectedLead.feedback && (
                  <button
                    onClick={() => {
                      setSelectedLead(null);
                      window.location.href = `/advisor/feedback?leadId=${selectedLead.id}`;
                    }}
                    className="btn-primary"
                  >
                    הוסף משוב
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
