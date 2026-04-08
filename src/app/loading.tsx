export default function Loading() {
  return (
    <div className="flex h-screen items-center justify-center bg-bg-primary flex-col gap-6">
      <p className="text-5xl">👻</p>
      <div className="flex flex-col items-center gap-2">
        <p className="font-pixel text-sm text-accent-green glow-green animate-blink">
          LETTERGHOST
        </p>
        <p className="font-pixel text-[8px] text-text-dim">SUMMONING THE GHOST...</p>
      </div>
      <div className="flex gap-1 mt-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-2 h-2 bg-accent-green"
            style={{
              animation: `blink 1s step-end ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
