import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, X as XIcon, UserCheck, UserX } from 'lucide-react';
import { api } from '../../utils/api';
import { Advisor } from '../../types';

const createAdvisorSchema = z.object({
  name: z.string().min(2, 'שם חייב להכיל לפחות 2 תווים'),
  email: z.string().email('נא להזין כתובת אימייל תקינה'),
  password: z.string().min(6, 'סיסמה חייבת להכיל לפחות 6 תווים'),
  phone: z.string().optional(),
  experienceYears: z.number().int().min(0).optional(),
});

type CreateAdvisorForm = z.infer<typeof createAdvisorSchema>;

export default function AdvisorsList() {
  const [advisors, setAdvisors] = useState<Advisor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAdvisorForm>({
    resolver: zodResolver(createAdvisorSchema),
    defaultValues: {
      experienceYears: 0,
    },
  });

  useEffect(() => {
    fetchAdvisors();
  }, []);

  const fetchAdvisors = async () => {
    try {
      const response = await api.get('/advisors');
      setAdvisors(response.data);
    } catch (error) {
      console.error('Error fetching advisors:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: CreateAdvisorForm) => {
    setIsSubmitting(true);
    try {
      await api.post('/advisors', data);
      fetchAdvisors();
      setShowCreateModal(false);
      reset();
    } catch (error) {
      console.error('Error creating advisor:', error);
      alert('שגיאה ביצירת היועץ');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleAdvisorStatus = async (advisorId: string, active: boolean) => {
    try {
      await api.patch(`/advisors/${advisorId}`, { active: !active });
      fetchAdvisors();
    } catch (error) {
      console.error('Error updating advisor:', error);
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
        <h1 className="text-2xl font-bold text-secondary-900">ניהול יועצים</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          יועץ חדש
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {advisors.map((advisor) => (
          <div key={advisor.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-secondary-900">{advisor.name}</h3>
                <p className="text-secondary-500 text-sm" dir="ltr">{advisor.email}</p>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs ${
                  advisor.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {advisor.active ? 'פעיל' : 'לא פעיל'}
              </span>
            </div>

            <div className="space-y-2 text-sm text-secondary-600 mb-4">
              {advisor.phone && (
                <p dir="ltr">טלפון: {advisor.phone}</p>
              )}
              <p>ניסיון: {advisor.experienceYears} שנים</p>
              <p>לידים: {advisor._count?.leads || 0}</p>
              <p>משובים: {advisor._count?.feedbacks || 0}</p>
            </div>

            <button
              onClick={() => toggleAdvisorStatus(advisor.id, advisor.active)}
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg transition-colors ${
                advisor.active
                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                  : 'bg-green-50 text-green-600 hover:bg-green-100'
              }`}
            >
              {advisor.active ? (
                <>
                  <UserX size={18} />
                  השבת יועץ
                </>
              ) : (
                <>
                  <UserCheck size={18} />
                  הפעל יועץ
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      {advisors.length === 0 && (
        <div className="text-center py-12 text-secondary-500">
          לא נמצאו יועצים
        </div>
      )}

      {/* Create Advisor Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-secondary-200 flex justify-between items-center">
              <h2 className="text-xl font-bold">יועץ חדש</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  reset();
                }}
                className="text-secondary-500 hover:text-secondary-700"
              >
                <XIcon size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-secondary-700 font-medium mb-2">שם מלא</label>
                <input
                  type="text"
                  {...register('name')}
                  className="input-field"
                  placeholder="שם היועץ"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-secondary-700 font-medium mb-2">אימייל</label>
                <input
                  type="email"
                  {...register('email')}
                  className="input-field"
                  placeholder="email@example.com"
                  dir="ltr"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-secondary-700 font-medium mb-2">סיסמה</label>
                <input
                  type="password"
                  {...register('password')}
                  className="input-field"
                  placeholder="••••••••"
                  dir="ltr"
                />
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-secondary-700 font-medium mb-2">טלפון</label>
                <input
                  type="tel"
                  {...register('phone')}
                  className="input-field"
                  placeholder="050-000-0000"
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-secondary-700 font-medium mb-2">שנות ניסיון</label>
                <input
                  type="number"
                  {...register('experienceYears', { valueAsNumber: true })}
                  className="input-field"
                  min="0"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1"
                >
                  {isSubmitting ? 'יוצר...' : 'צור יועץ'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    reset();
                  }}
                  className="btn-secondary"
                >
                  ביטול
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
