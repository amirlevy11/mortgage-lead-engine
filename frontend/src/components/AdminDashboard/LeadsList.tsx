import { useState, useEffect } from 'react';
import { Eye, Check, X as XIcon } from 'lucide-react';
import { api } from '../../utils/api';
import { Lead, Advisor } from '../../types';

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

export default function LeadsList() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [advisors, setAdvisors] = useState<Advisor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const fetchData = async () => {
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const [leadsRes, advisorsRes] = await Promise.all([
        api.get(`/leads${params}`),
        api.get('/advisors?active=true'),
      ]);
      setLeads(leadsRes.data.data);
      setAdvisors(advisorsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLeadStatus = async (leadId: string, status: string) => {
    try {
      await api.patch(`/leads/${leadId}`, { status });
      fetchData();
      setSelectedLead(null);
    } catch (error) {
      console.error('Error updating lead:', error);
    }
  };

  const assignAdvisor = async (leadId: string, advisorId: string) => {
    try {
      await api.patch(`/leads/${leadId}`, { advisorId, status: 'SENT' });
      fetchData();
    } catch (error) {
      console.error('Error assigning advisor:', error);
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
        <h1 className="text-2xl font-bold text-secondary-900">ניהול לידים</h1>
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

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">שם</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">טלפון</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">סטטוס</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">יועץ</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">ניקוד</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">תאריך</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">פעולות</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-b border-secondary-100 hover:bg-secondary-50">
                  <td className="py-3 px-4">{lead.questionnaire?.user?.name || '-'}</td>
                  <td className="py-3 px-4 text-secondary-600" dir="ltr">
                    {lead.questionnaire?.user?.phone || '-'}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${statusColors[lead.status]}`}>
                      {statusLabels[lead.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {lead.advisor ? (
                      lead.advisor.name
                    ) : (
                      <select
                        className="input-field py-1 px-2 text-sm"
                        onChange={(e) => {
                          if (e.target.value) {
                            assignAdvisor(lead.id, e.target.value);
                          }
                        }}
                        defaultValue=""
                      >
                        <option value="">שייך יועץ</option>
                        {advisors.map((advisor) => (
                          <option key={advisor.id} value={advisor.id}>
                            {advisor.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`font-medium ${
                      (lead.questionnaire?.score || 0) >= 60
                        ? 'text-green-600'
                        : (lead.questionnaire?.score || 0) >= 40
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}>
                      {lead.questionnaire?.score || 0}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-secondary-600">
                    {new Date(lead.createdAt).toLocaleDateString('he-IL')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedLead(lead)}
                        className="p-2 text-secondary-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="צפייה"
                      >
                        <Eye size={18} />
                      </button>
                      {lead.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => updateLeadStatus(lead.id, 'APPROVED')}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="אשר"
                          >
                            <Check size={18} />
                          </button>
                          <button
                            onClick={() => updateLeadStatus(lead.id, 'REJECTED')}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="דחה"
                          >
                            <XIcon size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {leads.length === 0 && (
          <div className="text-center py-12 text-secondary-500">
            לא נמצאו לידים
          </div>
        )}
      </div>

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
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-secondary-500 text-sm">שם</p>
                  <p className="font-medium">{selectedLead.questionnaire?.user?.name}</p>
                </div>
                <div>
                  <p className="text-secondary-500 text-sm">אימייל</p>
                  <p className="font-medium" dir="ltr">{selectedLead.questionnaire?.user?.email}</p>
                </div>
                <div>
                  <p className="text-secondary-500 text-sm">טלפון</p>
                  <p className="font-medium" dir="ltr">{selectedLead.questionnaire?.user?.phone}</p>
                </div>
                <div>
                  <p className="text-secondary-500 text-sm">ניקוד</p>
                  <p className="font-medium">{selectedLead.questionnaire?.score}</p>
                </div>
              </div>

              {selectedLead.questionnaire?.answers && (
                <div className="border-t border-secondary-200 pt-4 mt-4">
                  <h3 className="font-bold mb-3">תשובות השאלון</h3>
                  <pre className="bg-secondary-50 p-4 rounded-lg text-sm overflow-x-auto" dir="ltr">
                    {JSON.stringify(selectedLead.questionnaire.answers, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-secondary-200">
                {selectedLead.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => updateLeadStatus(selectedLead.id, 'APPROVED')}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Check size={18} />
                      אשר ליד
                    </button>
                    <button
                      onClick={() => updateLeadStatus(selectedLead.id, 'REJECTED')}
                      className="btn-secondary flex items-center gap-2 text-red-600"
                    >
                      <XIcon size={18} />
                      דחה ליד
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
