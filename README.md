# TaskFlow

A responsive task-management dashboard built as a focused frontend pet project. TaskFlow demonstrates server-state patterns, optimistic UI and a product-style interface rather than a static CRUD demo.

## Live demo

[Open TaskFlow](https://kir-dev-flex.github.io/taskflow/)

## What it includes

- Search with debounce and URL-synced filters
- Filtering by status, workspace and assignee
- List, table and Kanban views with persistent UI preferences
- Pagination with prefetching of the next page
- Create, edit, complete and delete task flows
- Optimistic updates with cache rollback on errors
- Bulk selection and deletion
- Loading, empty, error, offline and background-refresh states
- Responsive layout and accessible keyboard focus

## Tech stack

- React 19 and TypeScript
- TanStack Query
- Zustand
- React Router
- Axios
- Vite
- CSS

## Architecture

The project is organised by feature. API functions, query keys and data hooks live inside their corresponding feature folders. TanStack Query owns remote server state and caching; Zustand stores interface state such as filters, view mode, modal state and selection.

DummyJSON provides the demo API. Its write endpoints simulate successful mutations without permanently changing server data, so changes can reset after a refetch.

## Run locally

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run lint
npm run build
```
