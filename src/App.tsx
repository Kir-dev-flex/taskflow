import './App.css'
import { TasksList } from './features/tasks/components/TasksList'
import { Providers } from './app/providers'
import { TaskForm } from './features/tasks/components/TaskForm'
import { useTasksUiStore } from './store/tasksUiStore'
import { ToastViewport } from './shared/components/ToastViewport'
import { ErrorBoundary } from './shared/components/ErrorBoundary'
import { OfflineBanner } from './shared/components/OfflineBanner'

function App() {
  const { setIsCreateModalOpen } = useTasksUiStore()

  return (
    <Providers>
      <ErrorBoundary>
        <OfflineBanner />
        <button type='button' onClick={() => setIsCreateModalOpen(true)}>Создать задачу</button>
        <TasksList />
        <TaskForm />
        <ToastViewport />
      </ErrorBoundary>
    </Providers>
  )
}

export default App
