import { AuthError } from '@supabase/supabase-js'

/** Traduce errores de Supabase Auth a mensajes claros en español. */
export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof AuthError) {
    switch (error.code) {
      case 'invalid_credentials':
        return 'Email o contraseña incorrectos.'
      case 'email_not_confirmed':
        return 'Confirma tu email antes de iniciar sesión. Revisa tu bandeja de entrada.'
      case 'user_already_exists':
      case 'email_exists':
        return 'Ya existe una cuenta con ese email.'
      case 'weak_password':
        return 'La contraseña es demasiado débil. Usa al menos 8 caracteres.'
      case 'over_request_rate_limit':
      case 'over_email_send_rate_limit':
        return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
      case 'signup_disabled':
        return 'El registro de nuevos usuarios está deshabilitado.'
      case 'validation_failed':
        return 'Revisa los datos ingresados.'
      default:
        return error.message
    }
  }
  return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
}
