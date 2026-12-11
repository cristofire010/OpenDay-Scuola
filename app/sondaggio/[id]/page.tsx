import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { SurveyForm } from '@/components/survey/survey-form'
import { getAssignment } from '@/lib/assignments'
import { hasSurveyUnlock } from '@/lib/survey-access'

export const metadata: Metadata = {
  title: 'Sondaggio — OpenVolta',
  description: 'Completa il sondaggio per aprire il biglietto del giro.',
}

export const dynamic = 'force-dynamic'

export default async function SurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const assignment = await getAssignment(id)

  if (!assignment || assignment.participant.completedAt) notFound()

  if (await hasSurveyUnlock(id)) {
    redirect(`/assegnazione/${id}`)
  }

  return (
    <SurveyForm
      assignmentId={id}
      groupSize={assignment.participant.groupSize}
      ticketName={assignment.participant.displayName}
    />
  )
}
