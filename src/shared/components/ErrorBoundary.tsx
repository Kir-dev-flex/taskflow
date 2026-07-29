import { Component, type ReactNode } from 'react'

type Props = {
    children: ReactNode
    fallback?: ReactNode
}

type State = {
    hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback ?? (
                <div className='error-boundary'>
                    <div className='error-state-content'>
                        <span className='empty-icon'>!</span>
                        <h3>Something went wrong</h3>
                        <p>The interface hit an unexpected error. Your server data is safe.</p>
                        <button className='primary-button' type='button' onClick={() => this.setState({ hasError: false })}>
                            Try again
                        </button>
                    </div>
                </div>
            )
        }

        return this.props.children
    }
}
