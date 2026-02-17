import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Star, Send, Check } from 'lucide-react';
import { api } from '../../utils/api';
import { Lead } from '../../types';

const feedbackSchema = z.object({
  leadId: z.string().min(1, 'נא לבחור ליד'),
  rating: z.number().min(1, 'נא לדרג').max(5),
  notes: z.string().optional(),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

export default function FeedbackForm() {
  const [searchParams] = useSearchParams();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      leadId: searchParams.get('leadId') || '',
      rating: 0,
      notes: '',
    },
  });

  const watchedRating = watch('rating');
  const watchedLeadId = watch('leadId');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await api.get('/leads/my-leads?status=CONTACTED');
      // Filter leads without feedback
      const leadsWithoutFeedback = response.data.filter((lead: Lead) => !lead.feedback);
      setLeads(leadsWithoutFeedback);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: FeedbackFormData) => {
    setIsSubmitting(true);
    try {
      await api.post('/feedback', data);
      setSuccess(true);
      reset();
      fetchLeads();
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('שגיאה בשליחת המשוב');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedLead = leads.find((l) => l.id === watchedLeadId);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-secondary-900 mb-6">הוספת משוב</h1>

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 text-green-700">
          <Check size={20} />
          <span>המשוב נשלח בהצלחה!</span>
        </div>
      )}

      {leads.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-secondary-500 mb-4">אין לידים הממתינים למשוב</p>
          <p className="text-sm text-secondary-400">
            משובים ניתן להוסיף רק ללידים בסטטוס "נוצר קשר"
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
          {/* Lead Selection */}
          <div>
            <label className="block text-secondary-700 font-medium mb-2">בחר ליד</label>
            <select {...register('leadId')} className="input-field">
              <option value="">בחר ליד למשוב</option>
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>
                  {lead.questionnaire?.user?.name} - {new Date(lead.createdAt).toLocaleDateString('he-IL')}
                </option>
              ))}
            </select>
            {errors.leadId && (
              <p className="text-red-500 text-sm mt-1">{errors.leadId.message}</p>
            )}
          </div>

          {/* Selected Lead Info */}
          {selectedLead && (
            <div className="bg-secondary-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">{selectedLead.questionnaire?.user?.name}</h3>
              <div className="text-sm text-secondary-600 space-y-1">
                <p>טלפון: <span dir="ltr">{selectedLead.questionnaire?.user?.phone}</span></p>
                <p>אימייל: <span dir="ltr">{selectedLead.questionnaire?.user?.email}</span></p>
              </div>
            </div>
          )}

          {/* Rating */}
          <div>
            <label className="block text-secondary-700 font-medium mb-2">דירוג</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setValue('rating', rating)}
                  onMouseEnter={() => setHoveredRating(rating)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    size={32}
                    className={
                      rating <= (hoveredRating || watchedRating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-secondary-300'
                    }
                  />
                </button>
              ))}
            </div>
            <input type="hidden" {...register('rating', { valueAsNumber: true })} />
            {errors.rating && (
              <p className="text-red-500 text-sm mt-1">{errors.rating.message}</p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-secondary-700 font-medium mb-2">הערות (אופציונלי)</label>
            <textarea
              {...register('notes')}
              className="input-field min-h-[120px]"
              placeholder="הוסף הערות על השיחה..."
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting || !watchedLeadId}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                שולח...
              </>
            ) : (
              <>
                <Send size={20} />
                שלח משוב
              </>
            )}
          </button>
        </form>
      )}

      {/* Previous Feedbacks */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-secondary-900 mb-4">משובים שהגשתי</h2>
        <PreviousFeedbacks />
      </div>
    </div>
  );
}

function PreviousFeedbacks() {
  const [feedbacks, setFeedbacks] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await api.get('/leads/my-leads?status=COMPLETED');
        setFeedbacks(response.data.filter((lead: Lead) => lead.feedback));
      } catch (error) {
        console.error('Error fetching feedbacks:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeedbacks();
  }, []);

  if (loading) {
    return <div className="text-secondary-500">טוען...</div>;
  }

  if (feedbacks.length === 0) {
    return <div className="text-secondary-500">עדיין לא הגשת משובים</div>;
  }

  return (
    <div className="space-y-3">
      {feedbacks.map((lead) => (
        <div key={lead.id} className="card">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-medium">{lead.questionnaire?.user?.name}</p>
              <p className="text-sm text-secondary-500">
                {new Date(lead.feedback!.createdAt).toLocaleDateString('he-IL')}
              </p>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={16}
                  className={
                    star <= lead.feedback!.rating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-secondary-300'
                  }
                />
              ))}
            </div>
          </div>
          {lead.feedback?.notes && (
            <p className="mt-2 text-sm text-secondary-600">{lead.feedback.notes}</p>
          )}
        </div>
      ))}
    </div>
  );
}
