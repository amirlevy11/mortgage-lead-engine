import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Users } from 'lucide-react';
import { api } from '../../utils/api';
import { Lead } from '../../types';

interface BillingSummary {
  totalLeads: number;
  totalAmount: number;
  byAdvisor: Record<string, number>;
}

export default function BillingTracker() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [summary, setSummary] = useState<BillingSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [leadsRes, summaryRes] = await Promise.all([
        api.get('/leads?status=COMPLETED'),
        api.get('/leads/billing/summary'),
      ]);
      setLeads(leadsRes.data.data);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching billing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateBilling = async (leadId: string, billable: boolean, amount: number) => {
    try {
      await api.patch(`/leads/${leadId}`, { billable, amount });
      fetchData();
    } catch (error) {
      console.error('Error updating billing:', error);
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
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">מעקב חיובים</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-500 text-white">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-secondary-600 text-sm">סה"כ הכנסות</p>
              <p className="text-2xl font-bold text-secondary-900">
                {(summary?.totalAmount || 0).toLocaleString()} ש"ח
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-blue-500 text-white">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-secondary-600 text-sm">לידים לחיוב</p>
              <p className="text-2xl font-bold text-secondary-900">
                {summary?.totalLeads || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-purple-500 text-white">
              <Users size={24} />
            </div>
            <div>
              <p className="text-secondary-600 text-sm">יועצים פעילים</p>
              <p className="text-2xl font-bold text-secondary-900">
                {Object.keys(summary?.byAdvisor || {}).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* By Advisor */}
      {summary && Object.keys(summary.byAdvisor).length > 0 && (
        <div className="card mb-8">
          <h2 className="text-lg font-bold text-secondary-900 mb-4">הכנסות לפי יועץ</h2>
          <div className="space-y-3">
            {Object.entries(summary.byAdvisor).map(([advisor, amount]) => (
              <div
                key={advisor}
                className="flex justify-between items-center p-3 bg-secondary-50 rounded-lg"
              >
                <span className="font-medium">{advisor}</span>
                <span className="text-primary-600 font-bold">{amount.toLocaleString()} ש"ח</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leads Table */}
      <div className="card">
        <h2 className="text-lg font-bold text-secondary-900 mb-4">לידים שהושלמו</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">שם</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">יועץ</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">תאריך</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">לחיוב</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">סכום</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-b border-secondary-100">
                  <td className="py-3 px-4">{lead.questionnaire?.user?.name || '-'}</td>
                  <td className="py-3 px-4">{lead.advisor?.name || '-'}</td>
                  <td className="py-3 px-4 text-secondary-600">
                    {new Date(lead.createdAt).toLocaleDateString('he-IL')}
                  </td>
                  <td className="py-3 px-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={lead.billable}
                        onChange={(e) => updateBilling(lead.id, e.target.checked, lead.amount)}
                        className="w-5 h-5 text-primary-600 rounded"
                      />
                      <span>{lead.billable ? 'כן' : 'לא'}</span>
                    </label>
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={lead.amount}
                      onChange={(e) => updateBilling(lead.id, lead.billable, parseFloat(e.target.value) || 0)}
                      className="input-field py-1 px-2 w-24"
                      disabled={!lead.billable}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {leads.length === 0 && (
          <div className="text-center py-12 text-secondary-500">
            אין לידים שהושלמו
          </div>
        )}
      </div>
    </div>
  );
}
