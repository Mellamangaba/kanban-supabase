import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { GitHubIcon, GoogleIcon } from '@/components/ui/BrandIcons'
import { signInWithProvider } from './api'
import type { OAuthProvider } from './api'
import { getAuthErrorMessage } from './errors'

interface OAuthButtonsProps {
  disabled?: boolean
  onError: (message: string) => void
}

export function OAuthButtons({ disabled, onError }: OAuthButtonsProps) {
  const [pending, setPending] = useState<OAuthProvider | null>(null)

  async function handleClick(provider: OAuthProvider) {
    setPending(provider)
    try {
      await signInWithProvider(provider) // redirige al proveedor
    } catch (err) {
      onError(getAuthErrorMessage(err))
      setPending(null)
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button
        variant="secondary"
        disabled={disabled || pending !== null}
        loading={pending === 'github'}
        onClick={() => handleClick('github')}
      >
        {pending !== 'github' && <GitHubIcon className="h-4 w-4" />}
        GitHub
      </Button>
      <Button
        variant="secondary"
        disabled={disabled || pending !== null}
        loading={pending === 'google'}
        onClick={() => handleClick('google')}
      >
        {pending !== 'google' && <GoogleIcon className="h-4 w-4" />}
        Google
      </Button>
    </div>
  )
}
