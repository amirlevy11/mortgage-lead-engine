import { useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, Shield, Users } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: Clock,
      title: 'מהיר ופשוט',
      description: 'מילוי השאלון לוקח פחות מ-3 דקות',
    },
    {
      icon: Shield,
      title: 'ללא התחייבות',
      description: 'בדיקה ראשונית חינמית וללא מחויבות',
    },
    {
      icon: Users,
      title: 'יועצים מקצועיים',
      description: 'צוות יועצי משכנתאות מנוסים ומוסמכים',
    },
    {
      icon: CheckCircle,
      title: 'התאמה אישית',
      description: 'פתרון מותאם לצרכים ולמצב הפיננסי שלך',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-700">משכנתא חכמה</h1>
          <button
            onClick={() => navigate('/login')}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            כניסת יועצים
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-16 md:py-24">
        <div className="text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-secondary-900 mb-6">
            בדיקת משכנתא מהירה
          </h2>
          <p className="text-xl text-secondary-600 mb-8 max-w-2xl mx-auto">
            גלה את האפשרויות שלך לקבלת משכנתא בתהליך קצר ופשוט.
            מלא את השאלון וקבל תשובה מיועץ מומחה.
          </p>
          <button
            onClick={() => navigate('/questionnaire')}
            className="btn-primary text-lg px-8 py-4"
          >
            התחל בדיקה עכשיו
          </button>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h3 className="text-2xl font-bold text-center text-secondary-900 mb-12">
            למה לבדוק אצלנו?
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-4">
                  <benefit.icon size={32} />
                </div>
                <h4 className="text-lg font-semibold text-secondary-900 mb-2">
                  {benefit.title}
                </h4>
                <p className="text-secondary-600">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-secondary-50">
        <div className="max-w-6xl mx-auto px-4">
          <h3 className="text-2xl font-bold text-center text-secondary-900 mb-12">
            איך זה עובד?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold mb-4">
                1
              </div>
              <h4 className="text-lg font-semibold mb-2">מלא את השאלון</h4>
              <p className="text-secondary-600">
                ענה על מספר שאלות קצרות על המצב הפיננסי והנכס המבוקש
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold mb-4">
                2
              </div>
              <h4 className="text-lg font-semibold mb-2">בקש שיחה</h4>
              <p className="text-secondary-600">
                אם מעוניין, בקש שיחת ייעוץ עם אחד מהמומחים שלנו
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold mb-4">
                3
              </div>
              <h4 className="text-lg font-semibold mb-2">קבל ייעוץ מותאם</h4>
              <p className="text-secondary-600">
                יועץ מומחה יחזור אליך עם פתרונות מותאמים אישית
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold text-secondary-900 mb-4">
            מוכן להתחיל?
          </h3>
          <p className="text-xl text-secondary-600 mb-8">
            הבדיקה לוקחת פחות מ-3 דקות וללא התחייבות
          </p>
          <button
            onClick={() => navigate('/questionnaire')}
            className="btn-primary text-lg px-8 py-4"
          >
            התחל בדיקה חינמית
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary-900 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-secondary-400">
            © {new Date().getFullYear()} משכנתא חכמה. כל הזכויות שמורות.
          </p>
        </div>
      </footer>
    </div>
  );
}
