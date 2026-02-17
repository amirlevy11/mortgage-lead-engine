import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, ArrowLeft, Home, Briefcase, Building, User } from 'lucide-react';
import { api } from '../../utils/api';
import { QuestionnaireAnswers } from '../../types';

const schema = z.object({
  currentSituation: z.object({
    ownRentStatus: z.string().min(1, 'נא לבחור אפשרות'),
    existingMortgage: z.boolean(),
    inquiryReason: z.string().min(1, 'נא לבחור סיבה'),
  }),
  financialProfile: z.object({
    employmentType: z.string().min(1, 'נא לבחור סוג תעסוקה'),
    grossMonthlyIncome: z.string().min(1, 'נא לבחור טווח הכנסה'),
    existingDebts: z.string().min(1, 'נא לבחור רמת התחייבויות'),
  }),
  propertyDetails: z.object({
    propertyType: z.string().min(1, 'נא לבחור סוג נכס'),
    estimatedValue: z.string().min(1, 'נא לבחור טווח מחירים'),
    timeline: z.string().min(1, 'נא לבחור לוח זמנים'),
  }),
  contact: z.object({
    name: z.string().min(2, 'נא להזין שם מלא'),
    phone: z.string().min(9, 'נא להזין מספר טלפון תקין'),
    email: z.string().email('נא להזין כתובת אימייל תקינה'),
    preferredTime: z.string().min(1, 'נא לבחור זמן מועדף'),
  }),
});

type FormData = z.infer<typeof schema>;

const steps = [
  { id: 'currentSituation', title: 'מצב נוכחי', icon: Home },
  { id: 'financialProfile', title: 'פרופיל פיננסי', icon: Briefcase },
  { id: 'propertyDetails', title: 'פרטי הנכס', icon: Building },
  { id: 'contact', title: 'פרטי התקשרות', icon: User },
];

export default function Questionnaire() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
    trigger,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentSituation: {
        ownRentStatus: '',
        existingMortgage: false,
        inquiryReason: '',
      },
      financialProfile: {
        employmentType: '',
        grossMonthlyIncome: '',
        existingDebts: '',
      },
      propertyDetails: {
        propertyType: '',
        estimatedValue: '',
        timeline: '',
      },
      contact: {
        name: '',
        phone: '',
        email: '',
        preferredTime: '',
      },
    },
  });

  const stepFields: Record<number, string[]> = {
    0: ['currentSituation.ownRentStatus', 'currentSituation.existingMortgage', 'currentSituation.inquiryReason'],
    1: ['financialProfile.employmentType', 'financialProfile.grossMonthlyIncome', 'financialProfile.existingDebts'],
    2: ['propertyDetails.propertyType', 'propertyDetails.estimatedValue', 'propertyDetails.timeline'],
    3: ['contact.name', 'contact.phone', 'contact.email', 'contact.preferredTime'],
  };

  const validateStep = async () => {
    const fields = stepFields[currentStep] as any[];
    const isValid = await trigger(fields);
    return isValid;
  };

  const nextStep = async () => {
    setValidationError(null);
    const isValid = await validateStep();
    if (isValid && currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else if (!isValid) {
      setValidationError('נא למלא את כל השדות הנדרשים');
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const response = await api.post('/questionnaires', data as QuestionnaireAnswers);
      navigate(`/summary/${response.data.id}`);
    } catch (error) {
      console.error('Error submitting questionnaire:', error);
      alert('אירעה שגיאה בשליחת הטופס. נא לנסות שוב.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className={`flex flex-col items-center ${
                  index <= currentStep ? 'text-primary-600' : 'text-secondary-400'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                    index < currentStep
                      ? 'bg-primary-600 text-white'
                      : index === currentStep
                      ? 'bg-primary-100 border-2 border-primary-600'
                      : 'bg-secondary-200'
                  }`}
                >
                  <step.icon size={20} />
                </div>
                <span className="text-xs hidden sm:block">{step.title}</span>
              </div>
            ))}
          </div>
          <div className="h-2 bg-secondary-200 rounded-full">
            <div
              className="h-full bg-primary-600 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Card */}
        <div className="card">
          <h2 className="text-2xl font-bold text-secondary-900 mb-6">
            {steps[currentStep].title}
          </h2>

          <form onSubmit={handleSubmit(onSubmit)}>
            {validationError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
                {validationError}
              </div>
            )}
            {/* Step 1: Current Situation */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה מצב המגורים הנוכחי שלך?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'own', label: 'בעל דירה' },
                      { value: 'rent', label: 'שוכר' },
                      { value: 'parents', label: 'גר עם הורים' },
                      { value: 'other', label: 'אחר' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all ${
                          watch('currentSituation.ownRentStatus') === option.value
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-secondary-300 hover:border-primary-400'
                        }`}
                      >
                        <input
                          type="radio"
                          value={option.value}
                          {...register('currentSituation.ownRentStatus')}
                          className="sr-only"
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.currentSituation?.ownRentStatus && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.currentSituation.ownRentStatus.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    האם יש לך משכנתא קיימת?
                  </label>
                  <Controller
                    name="currentSituation.existingMortgage"
                    control={control}
                    render={({ field }) => (
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                            className="w-5 h-5 text-primary-600"
                          />
                          <span>כן</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={field.value === false}
                            onChange={() => field.onChange(false)}
                            className="w-5 h-5 text-primary-600"
                          />
                          <span>לא</span>
                        </label>
                      </div>
                    )}
                  />
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה סיבת הפנייה?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'purchase', label: 'רכישת דירה' },
                      { value: 'refinance', label: 'מיחזור משכנתא' },
                      { value: 'upgrade', label: 'שדרוג דירה' },
                      { value: 'investment', label: 'נכס להשקעה' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all ${
                          watch('currentSituation.inquiryReason') === option.value
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-secondary-300 hover:border-primary-400'
                        }`}
                      >
                        <input
                          type="radio"
                          value={option.value}
                          {...register('currentSituation.inquiryReason')}
                          className="sr-only"
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.currentSituation?.inquiryReason && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.currentSituation.inquiryReason.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Financial Profile */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה סוג התעסוקה שלך?
                  </label>
                  <select
                    {...register('financialProfile.employmentType')}
                    className="input-field"
                  >
                    <option value="">בחר סוג תעסוקה</option>
                    <option value="employee">שכיר</option>
                    <option value="self_employed">עצמאי</option>
                    <option value="business_owner">בעל עסק</option>
                    <option value="freelancer">פרילנסר</option>
                    <option value="retired">פנסיונר</option>
                    <option value="other">אחר</option>
                  </select>
                  {errors.financialProfile?.employmentType && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.financialProfile.employmentType.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה ההכנסה החודשית ברוטו (משק בית)?
                  </label>
                  <select
                    {...register('financialProfile.grossMonthlyIncome')}
                    className="input-field"
                  >
                    <option value="">בחר טווח הכנסה</option>
                    <option value="under_10000">עד 10,000 ש"ח</option>
                    <option value="10000_15000">10,000 - 15,000 ש"ח</option>
                    <option value="15000_25000">15,000 - 25,000 ש"ח</option>
                    <option value="25000_40000">25,000 - 40,000 ש"ח</option>
                    <option value="over_40000">מעל 40,000 ש"ח</option>
                  </select>
                  {errors.financialProfile?.grossMonthlyIncome && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.financialProfile.grossMonthlyIncome.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה רמת ההתחייבויות הקיימות (הלוואות, ליסינג וכו')?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'none', label: 'אין התחייבויות' },
                      { value: 'low', label: 'נמוכה' },
                      { value: 'moderate', label: 'בינונית' },
                      { value: 'high', label: 'גבוהה' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all ${
                          watch('financialProfile.existingDebts') === option.value
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-secondary-300 hover:border-primary-400'
                        }`}
                      >
                        <input
                          type="radio"
                          value={option.value}
                          {...register('financialProfile.existingDebts')}
                          className="sr-only"
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.financialProfile?.existingDebts && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.financialProfile.existingDebts.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Property Details */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה סוג הנכס המבוקש?
                  </label>
                  <select
                    {...register('propertyDetails.propertyType')}
                    className="input-field"
                  >
                    <option value="">בחר סוג נכס</option>
                    <option value="apartment">דירה</option>
                    <option value="penthouse">פנטהאוז</option>
                    <option value="house">בית פרטי</option>
                    <option value="duplex">דופלקס</option>
                    <option value="garden_apartment">דירת גן</option>
                    <option value="other">אחר</option>
                  </select>
                  {errors.propertyDetails?.propertyType && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.propertyDetails.propertyType.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה טווח המחירים המשוער?
                  </label>
                  <select
                    {...register('propertyDetails.estimatedValue')}
                    className="input-field"
                  >
                    <option value="">בחר טווח מחירים</option>
                    <option value="under_1m">עד 1,000,000 ש"ח</option>
                    <option value="1m_1.5m">1,000,000 - 1,500,000 ש"ח</option>
                    <option value="1.5m_2m">1,500,000 - 2,000,000 ש"ח</option>
                    <option value="2m_3m">2,000,000 - 3,000,000 ש"ח</option>
                    <option value="3m_5m">3,000,000 - 5,000,000 ש"ח</option>
                    <option value="over_5m">מעל 5,000,000 ש"ח</option>
                  </select>
                  {errors.propertyDetails?.estimatedValue && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.propertyDetails.estimatedValue.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מה לוח הזמנים המתוכנן?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'immediate', label: 'מיידי' },
                      { value: '1_3_months', label: '1-3 חודשים' },
                      { value: '3_6_months', label: '3-6 חודשים' },
                      { value: '6_12_months', label: '6-12 חודשים' },
                      { value: 'exploring', label: 'רק בודק' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all ${
                          watch('propertyDetails.timeline') === option.value
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-secondary-300 hover:border-primary-400'
                        }`}
                      >
                        <input
                          type="radio"
                          value={option.value}
                          {...register('propertyDetails.timeline')}
                          className="sr-only"
                        />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.propertyDetails?.timeline && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.propertyDetails.timeline.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Contact */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    שם מלא
                  </label>
                  <input
                    type="text"
                    {...register('contact.name')}
                    className="input-field"
                    placeholder="הזן את שמך המלא"
                  />
                  {errors.contact?.name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.contact.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מספר טלפון
                  </label>
                  <input
                    type="tel"
                    {...register('contact.phone')}
                    className="input-field"
                    placeholder="050-000-0000"
                    dir="ltr"
                  />
                  {errors.contact?.phone && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.contact.phone.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    כתובת אימייל
                  </label>
                  <input
                    type="email"
                    {...register('contact.email')}
                    className="input-field"
                    placeholder="email@example.com"
                    dir="ltr"
                  />
                  {errors.contact?.email && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.contact.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-secondary-700 font-medium mb-2">
                    מתי נוח לך שנחזור אליך?
                  </label>
                  <select
                    {...register('contact.preferredTime')}
                    className="input-field"
                  >
                    <option value="">בחר זמן מועדף</option>
                    <option value="morning">בוקר (9:00-12:00)</option>
                    <option value="noon">צהריים (12:00-15:00)</option>
                    <option value="afternoon">אחה"צ (15:00-18:00)</option>
                    <option value="evening">ערב (18:00-21:00)</option>
                    <option value="anytime">כל זמן</option>
                  </select>
                  {errors.contact?.preferredTime && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.contact.preferredTime.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-secondary-200">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 0}
                className="btn-secondary flex items-center gap-2 disabled:opacity-50"
              >
                <ArrowRight size={20} />
                הקודם
              </button>

              {currentStep < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="btn-primary flex items-center gap-2"
                >
                  הבא
                  <ArrowLeft size={20} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                      שולח...
                    </>
                  ) : (
                    'שלח בקשה'
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
