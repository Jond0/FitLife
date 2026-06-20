import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SportState {
  energyLevel: number
  pain: string
  sessionAdapted: boolean
  sessionStarted: boolean
  availableTime: number
  sessionDetails: any | null
  setEnergyLevel: (energyLevel: number) => void
  setPain: (pain: string) => void
  setSessionAdapted: (adapted: boolean) => void
  setSessionStarted: (started: boolean) => void
  setAvailableTime: (time: number) => void
  setSessionDetails: (details: any) => void
  resetSportDay: () => void
}

export const useSportStore = create<SportState>()(
  persist(
    (set) => ({
      energyLevel: 3,
      pain: "aucune",
      sessionAdapted: false,
      sessionStarted: false,
      availableTime: 45,
      sessionDetails: null,
      setEnergyLevel: (energyLevel) => set({ energyLevel }),
      setPain: (pain) => set({ pain }),
      setSessionAdapted: (sessionAdapted) => set({ sessionAdapted }),
      setSessionStarted: (sessionStarted) => set({ sessionStarted }),
      setAvailableTime: (availableTime) => set({ availableTime }),
      setSessionDetails: (sessionDetails) => set({ sessionDetails }),
      resetSportDay: () => set({ energyLevel: 3, pain: "aucune", sessionAdapted: false, sessionStarted: false, sessionDetails: null }),
    }),
    {
      name: 'fitlife-sport-storage',
    }
  )
)
