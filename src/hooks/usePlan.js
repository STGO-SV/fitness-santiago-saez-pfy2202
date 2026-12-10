import { createContext, useContext } from 'react'

export const ContextoPlan = createContext(null)

export function usePlan() {
  return useContext(ContextoPlan)
}
