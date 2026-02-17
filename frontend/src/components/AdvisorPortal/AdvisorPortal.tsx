import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../utils/api';
import { Lead } from '../../types';
import MyLeads from './MyLeads';
import FeedbackForm from './FeedbackForm';

interface AdvisorStats {
  leadsByStatus: Record<string, number>;
  averageRating: number;
  totalFeedbacks: number;
  totalBillable: number;
  billableLeadsCount: number;
}

function AdvisorHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdvisorStats | null>(null);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, leadsRes] = await Promise.all([
          api.get(`/advisors/${user?.id}/stats`),
          api.get('/leads/my-leads'),
        ]);
        setStats(statsRes.data);
        setRecentLeads(leadsRes.data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) {
      fetchData();
    }
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  const statusLabels: Record<string, string> = {
    PENDING: 'ממתין',
    APPROVED: 'אושר',
    SENT: 'נשלח',
    CONTACTED: 'נוצר קשר',
    COMPLETED: 'הושלם',
    REJECTED: 'נדחה',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">
        שלום, {user?.name}
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <p className="text-secondary-600 text-sm">לידים חדשים</p>
          <p className="text-2xl font-bold text-primary-600">
            {(stats?.leadsByStatus?.SENT || 0) + (stats?.leadsByStatus?.APPROVED || 0)}
          </p>
        </div>
        <div className="card">
          <p className="text-secondary-600 text-sm">לידים שהושלמו</p>
          <p className="text-2xl font-bold text-green-600">
            {stats?.leadsByStatus?.COMPLETED || 0}
          </p>
        </div>
        <div className="card">
          <p className="text-secondary-600 text-sm">דירוג ממוצע</p>
          <p className="text-2xl font-bold text-yellow-600">
            {stats?.averageRating?.toFixed(1) || '0.0'}
          </p>
        </div>
        <div className="card">
          <p className="text-secondary-600 text-sm">סה"כ משובים</p>
          <p className="text-2xl font-bold text-secondary-900">
            {stats?.totalFeedbacks || 0}
          </p>
        </div>
      </div>

      {/* Leads by Status */}
      <div className="card mb-8">
        <h2 className="text-lg font-bold text-secondary-900 mb-4">סטטוס לידים</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(stats?.leadsByStatus || {}).map(([status, count]) => (
            <div key={status} className="p-3 bg-secondary-50 rounded-lg">
              <p className="text-secondary-600 text-sm">{statusLabels[status] || status}</p>
              <p className="text-xl font-bold">{count as number}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Leads */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-secondary-900">לידים אחרונים</h2>
          <Link to="/advisor/leads" className="text-primary-600 hover:text-primary-700 text-sm">
            צפה בכל הלידים
          </Link>
        </div>
        <div className="space-y-3">
          {recentLeads.map((lead) => (
            <div
              key={lead.id}
              className="flex justify-between items-center p-3 bg-secondary-50 rounded-lg"
            >
              <div>
                <p className="font-medium">{lead.questionnaire?.user?.name}</p>
                <p className="text-sm text-secondary-600">
                  {new Date(lead.createdAt).toLocaleDateString('he-IL')}
                </p>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs ${
                  lead.status === 'COMPLETED'
                    ? 'bg-green-100 text-green-800'
                    : lead.status === 'CONTACTED'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {statusLabels[lead.status]}
              </span>
            </div>
          ))}
          {recentLeads.length === 0 && (
            <p className="text-center text-secondary-500 py-4">אין לידים חדשים</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdvisorPortal() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/advisor', label: 'דף הבית', icon: LayoutDashboard },
    { path: '/advisor/leads', label: 'הלידים שלי', icon: FileText },
    { path: '/advisor/feedback', label: 'משוב', icon: MessageSquare },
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
          <p className="text-sm text-secondary-600">פורטל יועצים</p>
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
            <Route path="/" element={<AdvisorHome />} />
            <Route path="/leads" element={<MyLeads />} />
            <Route path="/feedback" element={<FeedbackForm />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
