import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SportState {
  energyLevel: number
  pain: string
  sessionAdapted: boolean
  sessionStarted: boolean
  setEnergyLevel: (energyLevel: number) => void
  setPain: (pain: string) => void
  setSessionAdapted: (adapted: boolean) => void
  setSessionStarted: (started: boolean) => void
  resetSportDay: () => void
}

export const useSportStore = create<SportState>()(
  persist(
    (set) => ({
      energyLevel: 3,
      pain: "aucune",
      sessionAdapted: false,
      sessionStarted: false,
      setEnergyLevel: (energyLevel) => set({ energyLevel }),
      setPain: (pain) => set({ pain }),
      setSessionAdapted: (sessionAdapted) => set({ sessionAdapted }),
      setSessionStarted: (sessionStarted) => set({ sessionStarted }),
      resetSportDay: () => set({ energyLevel: 3, pain: "aucune", sessionAdapted: false, sessionStarted: false }),
    }),
    {
      name: 'fitlife-sport-storage',
    }
  )
)
