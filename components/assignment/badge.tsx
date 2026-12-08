import { getLine } from '@/lib/experiments'

interface BadgeProps {
  stop: {
    stationCode: string
    title: string
    room: string
    directions?: string | null
    meetingPoint?: string | null
    accent: string
  }
}

/** Targa della tappa: prende colore e inchiostro dai token della linea (app/globals.css). */
export function Badge({ stop }: BadgeProps) {
  const line = getLine(stop.accent)

  return (
    <span
      data-line={line.accent}
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-line text-sm font-bold text-line-foreground shadow-[0_2px_5px_-1px_rgba(20,28,58,0.25)]"
    >
      {stop.stationCode}
    </span>
  )
}
