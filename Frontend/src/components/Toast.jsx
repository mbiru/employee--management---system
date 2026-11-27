import { CheckCircle2, XCircle, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Toast() {
  const { toast, setToast } = useApp()

  if (!toast) return null

  const isError = toast.type === 'error'

  return (
    <div className="fixed right-4 top-4 z-[60] w-full max-w-sm">
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${
          isError
            ? 'border-red-200 bg-red-50 text-red-800'
            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
        }`}
      >
        {isError ? <XCircle size={20} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={20} className="mt-0.5 shrink-0" />}
        <p className="flex-1 text-sm font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="rounded p-0.5 opacity-70 hover:opacity-100"
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
