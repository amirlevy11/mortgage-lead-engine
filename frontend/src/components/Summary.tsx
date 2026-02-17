import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Phone, Mail, ArrowLeft } from 'lucide-react';
import { api } from '../utils/api';
import { Questionnaire } from '../types';

const statusMessages = {
  QUALIFIED: {
    title: 'הבקשה התקבלה בהצלחה!',
    message: 'המידע שלך נקלט במערכת. יועץ משכנתאות מנוסה יחזור אליך בהקדם.',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
  PENDING: {
    title: 'הבקשה בטיפול',
    message: 'המידע שלך נקלט ונמצא בבדיקה. נציג יחזור אליך בקרוב.',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
  },
  DISQUALIFIED: {
    title: 'תודה על הפנייה',
    message: 'לצערנו, בשלב זה לא נוכל לסייע לך. מומלץ לפנות לבנק ישירות.',
    color: 'text-secondary-600',
    bgColor: 'bg-secondary-50',
  },
  COMPLETED: {
    title: 'הבקשה הושלמה',
    message: 'הבקשה שלך טופלה. תודה שפנית אלינו.',
    color: 'text-primary-600',
    bgColor: 'bg-primary-50',
  },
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
};

export default function Summary() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuestionnaire = async () => {
      try {
        const response = await api.get(`/questionnaires/${id}`);
        setQuestionnaire(response.data);
      } catch {
        setError('לא ניתן לטעון את פרטי הבקשה');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchQuestionnaire();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary-50 to-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (error || !questionnaire) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary-50 to-white">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'בקשה לא נמצאה'}</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            חזרה לדף הבית
          </button>
        </div>
      </div>
    );
  }

  const status = statusMessages[questionnaire.status] || statusMessages.PENDING;
  const answers = questionnaire.answers;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Status Card */}
        <div className={`card mb-6 ${status.bgColor}`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${status.bgColor}`}>
              <CheckCircle size={40} className={status.color} />
            </div>
            <div>
              <h1 className={`text-2xl font-bold ${status.color}`}>{status.title}</h1>
              <p className="text-secondary-600 mt-1">{status.message}</p>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-secondary-900 mb-4">סיכום הפרטים</h2>

          <div className="space-y-4">
            <div className="border-b border-secondary-200 pb-4">
              <h3 className="font-medium text-secondary-700 mb-2">סיבת הפנייה</h3>
              <p className="text-secondary-900">
                {labelMaps.inquiryReason[answers.currentSituation.inquiryReason as keyof typeof labelMaps.inquiryReason] ||
                  answers.currentSituation.inquiryReason}
              </p>
            </div>

            <div className="border-b border-secondary-200 pb-4">
              <h3 className="font-medium text-secondary-700 mb-2">סוג תעסוקה</h3>
              <p className="text-secondary-900">
                {labelMaps.employmentType[answers.financialProfile.employmentType as keyof typeof labelMaps.employmentType] ||
                  answers.financialProfile.employmentType}
              </p>
            </div>

            <div className="border-b border-secondary-200 pb-4">
              <h3 className="font-medium text-secondary-700 mb-2">סוג הנכס</h3>
              <p className="text-secondary-900">
                {labelMaps.propertyType[answers.propertyDetails.propertyType as keyof typeof labelMaps.propertyType] ||
                  answers.propertyDetails.propertyType}
              </p>
            </div>

            <div className="border-b border-secondary-200 pb-4">
              <h3 className="font-medium text-secondary-700 mb-2">לוח זמנים</h3>
              <p className="text-secondary-900">
                {labelMaps.timeline[answers.propertyDetails.timeline as keyof typeof labelMaps.timeline] ||
                  answers.propertyDetails.timeline}
              </p>
            </div>

            <div>
              <h3 className="font-medium text-secondary-700 mb-2">פרטי התקשרות</h3>
              <div className="space-y-2">
                <p className="text-secondary-900">{answers.contact.name}</p>
                <p className="text-secondary-600 flex items-center gap-2">
                  <Phone size={16} />
                  <span dir="ltr">{answers.contact.phone}</span>
                </p>
                <p className="text-secondary-600 flex items-center gap-2">
                  <Mail size={16} />
                  <span dir="ltr">{answers.contact.email}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="card bg-primary-50 border border-primary-200">
          <h3 className="font-bold text-primary-800 mb-2">מה הלאה?</h3>
          <ul className="space-y-2 text-primary-700">
            <li className="flex items-start gap-2">
              <span className="text-primary-600">•</span>
              יועץ משכנתאות מוסמך יבדוק את הפרטים שלך
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-600">•</span>
              נחזור אליך בהתאם לזמן המועדף שציינת
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-600">•</span>
              השיחה הראשונית היא ללא עלות וללא התחייבות
            </li>
          </ul>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/')}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <ArrowLeft size={20} />
            חזרה לדף הבית
          </button>
        </div>
      </div>
    </div>
  );
}
