import { Menu, UserRound } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Topbar({ title, onMenuClick }) {
  const { session } = useApp()

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-beige-dark bg-cream/95 px-4 py-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg border border-beige-dark bg-white p-2 text-brown hover:bg-beige lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={18} />
        </button>
        <div>
          <h2 className="text-xl font-semibold text-charcoal">{title}</h2>
          <p className="text-sm text-brown-light">
            Welcome, {session?.fullNames || 'HR Administrator'}
          </p>
        </div>
      </div>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-terracotta-light text-terracotta">
        <UserRound size={18} />
      </div>
    </header>
  )
}
