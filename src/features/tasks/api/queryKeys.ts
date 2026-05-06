export const taskKeys = {
    all: ['tasks'] as const,
    lists: ['tasks', 'list'] as const,
    list: (
        page: number,
        limit: number,
        completed: boolean | null,
        activeProjectId: number | null,
        assigneeId: number | null,
        search: string,
    ) => ['tasks', 'list', page, limit, completed, activeProjectId, assigneeId, search] as const,
    detail: (id: number) => ['tasks', 'detail', id] as const,
}