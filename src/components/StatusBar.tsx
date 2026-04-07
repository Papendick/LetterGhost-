'use client'

interface StatusBarProps {
  noteTitle?: string
  provider: string
}

export default function StatusBar({ noteTitle, provider }: StatusBarProps) {
  const now = new Date()
  const time = now.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="h-7 flex items-center gap-4 px-4 border-t-2 border-pixel-border bg-bg-secondary flex-shrink-0">
      {/* Left: Logo */}
      <span className="font-pixel text-[7px] text-accent-green glow-green">
        LETTERGHOST v0.1
      </span>

      <span className="text-pixel-border">|</span>

      {/* Current note */}
      {noteTitle && (
        <>
          <span className="font-pixel text-[7px] text-text-dim truncate max-w-[200px]">
            {noteTitle.toUpperCase()}
          </span>
          <span className="text-pixel-border">|</span>
        </>
      )}

      <div className="flex-1" />

      {/* Right: Provider + time */}
      <span className="font-pixel text-[7px] text-accent-purple">
        LLM: {provider.toUpperCase()}
      </span>

      <span className="text-pixel-border">|</span>

      <span className="font-pixel text-[7px] text-text-dim">{time}</span>
    </div>
  )
}
