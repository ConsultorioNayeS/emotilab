import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('EmotiLab error:', error)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <main className="min-h-screen bg-dot-paper flex items-center justify-center p-4">
        <section className="max-w-md w-full bg-white border-2 border-ink rounded-2xl shadow-[6px_6px_0px_#1A1A1A] p-6 space-y-4">
          <h1 className="font-doodle text-3xl font-bold">Algo se trabó en EmotiLab</h1>
          <p className="text-sm text-ink/80 leading-relaxed">
            Tus datos guardados en este dispositivo no se borraron. Recarga la
            app para intentarlo de nuevo. Si necesitas ayuda urgente, llama a
            la Línea de la Vida: <strong>800 911 2000</strong>.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-11 px-4 rounded-xl bg-mint border-2 border-ink font-bold cursor-pointer"
            >
              Recargar EmotiLab
            </button>
            <a
              href="tel:8009112000"
              className="min-h-11 px-4 inline-flex items-center rounded-xl bg-coral border-2 border-ink font-bold"
            >
              Llamar 800 911 2000
            </a>
          </div>
        </section>
      </main>
    )
  }
}
