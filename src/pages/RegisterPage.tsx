import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { OAuthButtons } from '@/features/auth/OAuthButtons'
import { signUpWithEmail } from '@/features/auth/api'
import { getAuthErrorMessage } from '@/features/auth/errors'

const MIN_PASSWORD_LENGTH = 8

export default function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`)
      return
    }

    setSubmitting(true)
    try {
      const { needsConfirmation } = await signUpWithEmail(email.trim(), password, fullName.trim())
      if (needsConfirmation) {
        setConfirmationSentTo(email.trim())
        setSubmitting(false)
      }
      // Sin confirmación: ya hay sesión y PublicOnlyRoute redirige solo
    } catch (err) {
      setError(getAuthErrorMessage(err))
      setSubmitting(false)
    }
  }

  if (confirmationSentTo) {
    return (
      <AuthLayout
        title="Revisa tu correo"
        subtitle="Un último paso para activar tu cuenta"
        footer={
          <Link to="/login" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Volver a iniciar sesión
          </Link>
        }
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <MailCheck className="h-10 w-10 text-indigo-500" aria-hidden />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Enviamos un enlace de confirmación a{' '}
            <strong className="text-slate-900 dark:text-slate-100">{confirmationSentTo}</strong>. Ábrelo
            para activar tu cuenta.
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Crea tu cuenta"
      subtitle="Empieza a organizar tus proyectos"
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Inicia sesión
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <OAuthButtons disabled={submitting} onError={setError} />

        <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          o con email
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nombre"
            autoComplete="name"
            required
            maxLength={80}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
          />
          <Input
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
          />
          <Button type="submit" className="w-full" loading={submitting}>
            Crear cuenta
          </Button>
        </form>
      </div>
    </AuthLayout>
  )
}
