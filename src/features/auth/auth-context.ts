import { createContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export interface AuthContextValue {
  session: Session | null
  user: User | null
  /** true mientras se restaura la sesión al cargar la app */
  loading: boolean
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
