import { create } from 'zustand'

interface RecipeFilters {
  search: string
  category: string
  onlyMine: boolean
  onlyPublic: boolean
}

interface RecipeStore {
  filters: RecipeFilters
  setSearch: (v: string) => void
  setCategory: (v: string) => void
  setOnlyMine: (v: boolean) => void
  setOnlyPublic: (v: boolean) => void
  resetFilters: () => void
}

const defaultFilters: RecipeFilters = {
  search: '',
  category: '',
  onlyMine: false,
  onlyPublic: false,
}

export const useRecipeStore = create<RecipeStore>((set) => ({
  filters: defaultFilters,
  setSearch:     (search)     => set((s) => ({ filters: { ...s.filters, search } })),
  setCategory:   (category)   => set((s) => ({ filters: { ...s.filters, category } })),
  setOnlyMine:   (onlyMine)   => set((s) => ({ filters: { ...s.filters, onlyMine } })),
  setOnlyPublic: (onlyPublic) => set((s) => ({ filters: { ...s.filters, onlyPublic } })),
  resetFilters:  ()           => set({ filters: defaultFilters }),
}))
