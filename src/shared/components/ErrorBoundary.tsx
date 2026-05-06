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
            return (
                this.props.fallback ?? (
                    <div style={{ padding: 16 }}>
                        <div>Что-то пошло не так.</div>
                        <button type='button' onClick={() => this.setState({ hasError: false })}>
                            Попробовать снова
                        </button>
                    </div>
                )
            )
        }

        return this.props.children
    }
}

