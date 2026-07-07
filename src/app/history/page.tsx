import HistoryClient from './HistoryClient'

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-paper flex flex-col pt-20 font-sans text-ink-navy">
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-3xl font-display mb-8">Recently Viewed</h1>
        <HistoryClient />
      </div>
    </div>
  )
}
