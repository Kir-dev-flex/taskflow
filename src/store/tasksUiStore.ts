import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ViewMode = 'list' | 'kanban' | 'table'
type Density = 'comfortable' | 'compact'

type TasksUiState = {
    page: number,
    completed: boolean | null,
    search: string,
    assigneeId: number | null,
    activeProjectId: number | null,
    isCreateModalOpen: boolean,
    editingTaskId: number | null,
    viewMode: ViewMode,
    density: Density,
    selectedIds: number[],

    setPage: (page: number) => void
    setCompleted: (value: boolean | null) => void
    setSearch: (value: string) => void
    setAssigneeId: (value: number | null) => void
    setActiveProjectId: (value: number | null) => void
    setIsCreateModalOpen: (value: boolean) => void
    setEditingTaskId: (value: number | null) => void
    setViewMode: (value: ViewMode) => void
    setDensity: (value: Density) => void
    toggleSelectedId: (id: number) => void
    clearSelected: () => void
}

export const useTasksUiStore = create<TasksUiState>()(
    persist(
        (set) => ({
            page: 1,
            completed: null,
            search: '',
            assigneeId: null,
            activeProjectId: 1,
            isCreateModalOpen: false,
            editingTaskId: null,
            viewMode: 'list',
            density: 'comfortable',
            selectedIds: [],

            setPage: (page) => set({ page }),
            setCompleted: (value) => set({ completed: value }),
            setSearch: (value) => set(({ search: value })),
            setAssigneeId: (value) => set({ assigneeId: value }),
            setActiveProjectId: (value) => set({ activeProjectId: value }),
            setIsCreateModalOpen: (value) => set({ isCreateModalOpen: value }),
            setEditingTaskId: (value) => set({ editingTaskId: value }),
            setViewMode: (value) => set({ viewMode: value }),
            setDensity: (value) => set({ density: value }),
            toggleSelectedId: (id) =>
                set((state) => ({
                    selectedIds: state.selectedIds.includes(id)
                        ? state.selectedIds.filter((x) => x !== id)
                        : [...state.selectedIds, id],
                })),
            clearSelected: () => set({ selectedIds: [] }),
        }),
        {
            name: 'taskflow:tasks-ui',
            partialize: (state) => ({
                viewMode: state.viewMode,
                density: state.density,
            }),
        }
    )
)