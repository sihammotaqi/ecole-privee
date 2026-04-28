import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { EyeIcon, EyeSlashIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [tokenValid, setTokenValid] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: email || '',
      token: token || '',
    },
  });

  const password = watch('password');

  useEffect(() => {
    // Validate token on component mount
    if (!token || !email) {
      setTokenValid(false);
    } else {
      // In a real app, you would validate the token with the API
      // For now, we'll assume it's valid if both token and email are present
      setTokenValid(true);
    }
  }, [token, email]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      // Mock API call - in real app, this would call the password reset endpoint
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Mot de passe réinitialisé avec succès!');
      
      // Auto-login after successful password reset
      const loginResult = await login({
        email: data.email,
        password: data.password,
      });
      
      if (loginResult.success) {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      toast.error('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  if (tokenValid === false) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900 mb-4">
            <ExclamationTriangleIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Lien de réinitialisation invalide
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Ce lien de réinitialisation a expiré ou n'est pas valide.
          </p>
        </div>

        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <h3 className="text-sm font-medium text-red-800 dark:text-red-200 mb-2">
            Que faire?
          </h3>
          <ul className="text-sm text-red-700 dark:text-red-300 space-y-1 list-disc list-inside">
            <li>Demandez un nouveau lien de réinitialisation</li>
            <li>Vérifiez que vous utilisez le lien le plus récent</li>
            <li>Assurez-vous que le lien n'a pas expiré (24h)</li>
          </ul>
        </div>

        <div className="space-y-3">
          <Link
            to="/auth/forgot-password"
            className="w-full flex justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600 dark:focus:ring-blue-400"
          >
            Demander un nouveau lien
          </Link>
          
          <Link
            to="/auth/login"
            className="w-full flex justify-center rounded-md border border-gray-300 dark:border-gray-600 py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  if (tokenValid === null) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Vérification du lien de réinitialisation...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Réinitialiser votre mot de passe
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Choisissez un nouveau mot de passe sécurisé pour votre compte.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {/* Hidden fields */}
        <input type="hidden" {...register('token')} />
        <input type="hidden" {...register('email')} />

        {/* Email (read-only) */}
        <div>
          <label htmlFor="email-display" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Adresse email
          </label>
          <div className="mt-1">
            <input
              id="email-display"
              type="email"
              value={email}
              disabled
              className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 sm:text-sm"
            />
          </div>
        </div>

        {/* New Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Nouveau mot de passe
          </label>
          <div className="mt-1 relative">
            <input
              {...register('password', {
                required: 'Le mot de passe est obligatoire',
                minLength: {
                  value: 8,
                  message: 'Le mot de passe doit contenir au moins 8 caractères',
                },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
                  message: 'Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial',
                },
              })}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 pr-10 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-400 dark:focus:ring-blue-400 sm:text-sm"
              placeholder="••••••••"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeSlashIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              ) : (
                <EyeIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Confirmer le nouveau mot de passe
          </label>
          <div className="mt-1 relative">
            <input
              {...register('password_confirmation', {
                required: 'La confirmation du mot de passe est obligatoire',
                validate: (value) => value === password || 'Les mots de passe ne correspondent pas',
              })}
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 pr-10 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-400 dark:focus:ring-blue-400 sm:text-sm"
              placeholder="••••••••"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <EyeSlashIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              ) : (
                <EyeIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password_confirmation && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {errors.password_confirmation.message}
            </p>
          )}
        </div>

        {/* Submit button */}
        <div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-blue-500 dark:hover:bg-blue-600 dark:focus:ring-blue-400"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="animate-spin -ml-1 mr-3 h-5 w-5 text-white">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </div>
                Réinitialisation en cours...
              </div>
            ) : (
              <>
                <CheckCircleIcon className="h-5 w-5 mr-2" />
                Réinitialiser le mot de passe
              </>
            )}
          </button>
        </div>
      </form>

      {/* Password requirements */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
          Le mot de passe doit contenir:
        </h3>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <li>• Au moins 8 caractères</li>
          <li>• Au moins une lettre majuscule</li>
          <li>• Au moins une lettre minuscule</li>
          <li>• Au moins un chiffre</li>
          <li>• Au moins un caractère spécial (@$!%*?&)</li>
        </ul>
      </div>

      {/* Back to login */}
      <div className="text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Vous vous souvenez de votre mot de passe?{' '}
          <Link
            to="/auth/login"
            className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Retour à la connexion
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
