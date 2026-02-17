import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  DollarSign,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../utils/api';
import { DashboardStats } from '../../types';
import LeadsList from './LeadsList';
import AdvisorsList from './AdvisorsList';
import BillingTracker from './BillingTracker';

function DashboardHome() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!stats) {
    return <div className="text-red-500">שגיאה בטעינת הנתונים</div>;
  }

  const statCards = [
    {
      title: 'סה"כ שאלונים',
      value: stats.questionnaires.total,
      icon: FileText,
      color: 'bg-blue-500',
    },
    {
      title: 'לידים חדשים',
      value: stats.leads.byStatus?.PENDING || 0,
      icon: Users,
      color: 'bg-yellow-500',
    },
    {
      title: 'יועצים פעילים',
      value: stats.advisors.active,
      icon: Users,
      color: 'bg-green-500',
    },
    {
      title: 'הכנסות',
      value: `${stats.billing.totalBillable.toLocaleString()} ש"ח`,
      icon: DollarSign,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">לוח בקרה</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => (
          <div key={index} className="card">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${card.color} text-white`}>
                <card.icon size={24} />
              </div>
              <div>
                <p className="text-secondary-600 text-sm">{card.title}</p>
                <p className="text-2xl font-bold text-secondary-900">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Leads by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-lg font-bold text-secondary-900 mb-4">סטטוס לידים</h2>
          <div className="space-y-3">
            {Object.entries(stats.leads.byStatus || {}).map(([status, count]) => (
              <div key={status} className="flex justify-between items-center">
                <span className="text-secondary-600">{translateStatus(status)}</span>
                <span className="font-semibold">{count as number}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-bold text-secondary-900 mb-4">סטטוס שאלונים</h2>
          <div className="space-y-3">
            {Object.entries(stats.questionnaires.byStatus || {}).map(([status, count]) => (
              <div key={status} className="flex justify-between items-center">
                <span className="text-secondary-600">{translateQuestionnaireStatus(status)}</span>
                <span className="font-semibold">{count as number}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Leads */}
      <div className="card">
        <h2 className="text-lg font-bold text-secondary-900 mb-4">לידים אחרונים</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-secondary-200">
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">שם</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">אימייל</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">סטטוס</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">יועץ</th>
                <th className="text-right py-3 px-4 text-secondary-600 font-medium">תאריך</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentLeads.map((lead) => (
                <tr key={lead.id} className="border-b border-secondary-100">
                  <td className="py-3 px-4">{lead.questionnaire?.user?.name || '-'}</td>
                  <td className="py-3 px-4 text-secondary-600" dir="ltr">
                    {lead.questionnaire?.user?.email || '-'}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(lead.status)}`}>
                      {translateStatus(lead.status)}
                    </span>
                  </td>
                  <td className="py-3 px-4">{lead.advisor?.name || 'לא שויך'}</td>
                  <td className="py-3 px-4 text-secondary-600">
                    {new Date(lead.createdAt).toLocaleDateString('he-IL')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function translateStatus(status: string): string {
  const translations: Record<string, string> = {
    PENDING: 'ממתין',
    APPROVED: 'אושר',
    SENT: 'נשלח',
    CONTACTED: 'נוצר קשר',
    COMPLETED: 'הושלם',
    REJECTED: 'נדחה',
  };
  return translations[status] || status;
}

function translateQuestionnaireStatus(status: string): string {
  const translations: Record<string, string> = {
    PENDING: 'ממתין',
    COMPLETED: 'הושלם',
    QUALIFIED: 'מתאים',
    DISQUALIFIED: 'לא מתאים',
  };
  return translations[status] || status;
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    APPROVED: 'bg-blue-100 text-blue-800',
    SENT: 'bg-purple-100 text-purple-800',
    CONTACTED: 'bg-green-100 text-green-800',
    COMPLETED: 'bg-green-200 text-green-900',
    REJECTED: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/admin', label: 'לוח בקרה', icon: LayoutDashboard },
    { path: '/admin/leads', label: 'לידים', icon: FileText },
    { path: '/admin/advisors', label: 'יועצים', icon: Users },
    { path: '/admin/billing', label: 'חיובים', icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-secondary-50 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-64 bg-white shadow-lg transform transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 border-b border-secondary-200">
          <h1 className="text-xl font-bold text-primary-700">משכנתא חכמה</h1>
          <p className="text-sm text-secondary-600">פאנל ניהול</p>
        </div>

        <nav className="p-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                location.pathname === item.path
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-secondary-600 hover:bg-secondary-100'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 right-0 left-0 p-4 border-t border-secondary-200">
          <div className="px-4 py-2 mb-2">
            <p className="text-sm font-medium text-secondary-900">{user?.name}</p>
            <p className="text-xs text-secondary-500">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg w-full transition-colors"
          >
            <LogOut size={20} />
            <span>התנתק</span>
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 lg:mr-64">
        {/* Top Bar */}
        <header className="bg-white shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden text-secondary-600"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="text-sm text-secondary-600">
              {new Date().toLocaleDateString('he-IL', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/leads" element={<LeadsList />} />
            <Route path="/advisors" element={<AdvisorsList />} />
            <Route path="/billing" element={<BillingTracker />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
