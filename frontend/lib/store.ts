import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AppState {
  address: string | null
  initUsername: string | null
  hasHydrated: boolean
  setAddress: (address: string | null) => void
  setInitUsername: (username: string | null) => void
  setHasHydrated: (val: boolean) => void
  logout: () => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      address: null,
      initUsername: null,
      hasHydrated: false,
      setAddress: (address) => set({ address }),
      setInitUsername: (initUsername) => set({ initUsername }),
      setHasHydrated: (val) => set({ hasHydrated: val }),
      logout: () => set({ address: null, initUsername: null }),
    }),
    {
      name: 'initbet-store',
      partialize: (state) => ({
        address: state.address,
        initUsername: state.initUsername,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
