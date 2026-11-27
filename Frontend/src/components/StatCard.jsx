export default function StatCard({ title, value, icon: Icon, accent = 'terracotta' }) {
  const accents = {
    terracotta: 'bg-terracotta-light text-terracotta',
    brown: 'bg-beige text-brown',
    green: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <div className="rounded-xl border border-beige-dark/60 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brown-light">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-charcoal">{value}</p>
        </div>
        {Icon && (
          <div className={`rounded-lg p-2.5 ${accents[accent] || accents.terracotta}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </div>
  )
}
