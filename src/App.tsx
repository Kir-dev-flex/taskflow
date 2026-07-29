import './App.css'
import { Providers } from './app/providers'
import { TasksList } from './features/tasks/components/TasksList'
import { TaskForm } from './features/tasks/components/TaskForm'
import { ErrorBoundary } from './shared/components/ErrorBoundary'
import { OfflineBanner } from './shared/components/OfflineBanner'
import { ToastViewport } from './shared/components/ToastViewport'
import { useTasksUiStore } from './store/tasksUiStore'

const Logo = () => (
  <div className='brand-mark' aria-hidden='true'>
    <span />
    <span />
    <span />
  </div>
)

function App() {
  const setIsCreateModalOpen = useTasksUiStore((state) => state.setIsCreateModalOpen)

  return (
    <Providers>
      <ErrorBoundary>
        <div className='app-shell'>
          <OfflineBanner />

          <aside className='sidebar'>
            <a className='brand' href='./' aria-label='TaskFlow home'>
              <Logo />
              <span>TaskFlow</span>
            </a>

            <nav className='sidebar-nav' aria-label='Main navigation'>
              <p className='nav-label'>Workspace</p>
              <a className='nav-link is-active' href='#tasks'>
                <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M9 11l2 2 4-4M7 4h10a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z' /></svg>
                My tasks
                <span className='nav-count'>24</span>
              </a>
              <a className='nav-link' href='#overview'>
                <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 13h6V4H4v9zm0 7h6v-4H4v4zm10 0h6v-9h-6v9zm0-16v4h6V4h-6z' /></svg>
                Overview
              </a>
              <a className='nav-link' href='#team'>
                <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M16 20v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m7-10a4 4 0 100-8 4 4 0 000 8zm13 10v-2a4 4 0 00-3-3.87M16 2.13a4 4 0 010 7.75' /></svg>
                Team
              </a>

              <p className='nav-label nav-label--projects'>Projects</p>
              <a className='project-link' href='#product'>
                <span className='project-dot project-dot--violet' />
                Product design
              </a>
              <a className='project-link' href='#website'>
                <span className='project-dot project-dot--cyan' />
                Website launch
              </a>
              <a className='project-link' href='#research'>
                <span className='project-dot project-dot--orange' />
                User research
              </a>
            </nav>

            <div className='sidebar-footer'>
              <button className='help-link' type='button'>
                <span>?</span>
                Help center
              </button>
              <div className='profile-card'>
                <div className='avatar avatar--owner'>KD</div>
                <div>
                  <strong>Kirill D.</strong>
                  <span>Workspace owner</span>
                </div>
                <button className='icon-button icon-button--dark' type='button' aria-label='Profile options'>•••</button>
              </div>
            </div>
          </aside>

          <main className='main-content'>
            <header className='topbar'>
              <div className='mobile-brand'>
                <Logo />
                <strong>TaskFlow</strong>
              </div>
              <div className='topbar-actions'>
                <span className='sync-status'><i /> All changes synced</span>
                <button className='icon-button' type='button' aria-label='Notifications'>
                  <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4' /></svg>
                  <span className='notification-dot' />
                </button>
                <button className='primary-button topbar-create' type='button' onClick={() => setIsCreateModalOpen(true)}>
                  <span>+</span>
                  New task
                </button>
              </div>
            </header>

            <section className='workspace' id='tasks'>
              <div className='page-heading'>
                <div>
                  <p className='eyebrow'>Workspace / My tasks</p>
                  <h1>Good afternoon, Kirill</h1>
                  <p className='page-subtitle'>Here’s what’s happening with your projects today.</p>
                </div>
                <button className='primary-button heading-create' type='button' onClick={() => setIsCreateModalOpen(true)}>
                  <span>+</span>
                  New task
                </button>
              </div>

              <TasksList />
            </section>
          </main>

          <TaskForm />
          <ToastViewport />
        </div>
      </ErrorBoundary>
    </Providers>
  )
}

export default App
