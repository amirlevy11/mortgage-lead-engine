import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const schema = z.object({
  email: z.string().email('נא להזין כתובת אימייל תקינה'),
  password: z.string().min(6, 'הסיסמה חייבת להכיל לפחות 6 תווים'),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Redirect if already logged in
  if (user) {
    if (user.role === 'ADMIN') {
      navigate('/admin');
    } else if (user.role === 'ADVISOR') {
      navigate('/advisor');
    }
  }

  const onSubmit = async (data: FormData) => {
    setError(null);
    setIsLoading(true);

    try {
      await login(data.email, data.password);
      // Navigation will happen automatically based on role
    } catch {
      setError('שם משתמש או סיסמה שגויים');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white flex items-center justify-center py-8">
      <div className="w-full max-w-md px-4">
        <div className="card">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-secondary-900">כניסה למערכת</h1>
            <p className="text-secondary-600 mt-2">הזן את פרטי ההתחברות שלך</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-secondary-700 font-medium mb-2">
                כתובת אימייל
              </label>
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
              <label className="block text-secondary-700 font-medium mb-2">
                סיסמה
              </label>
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

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  מתחבר...
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  התחבר
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              חזרה לדף הבית
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
