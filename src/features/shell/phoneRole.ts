import { createContext, useContext } from 'react'
import type { DemoRole, Resident } from '../../domain/types'
import { useMe } from '../../store/hooks'

/** Whose phone this is. Each phone in the stage provides its own role, so "me" differs per phone. */
export const PhoneRoleContext = createContext<DemoRole>('riya')
export const usePhoneRole = (): DemoRole => useContext(PhoneRoleContext)

/** The resident who owns this phone (resident screens only; the guard phone has no resident). */
export function useMeHere(): Resident {
  const role = usePhoneRole()
  return useMe(role === 'srinivasan' ? 'srinivasan' : 'riya')
}

/** Greeting for the simulated time of day (IST hour). */
export const greetingFor = (hour: number): string =>
  hour < 5 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
