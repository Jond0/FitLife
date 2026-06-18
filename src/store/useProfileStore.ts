import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ProfileState {
  profileId: string | null
  setProfileId: (id: string | null) => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profileId: null,
      setProfileId: (id) => set({ profileId: id }),
    }),
    {
      name: 'fitlife-profile-storage',
    }
  )
)
