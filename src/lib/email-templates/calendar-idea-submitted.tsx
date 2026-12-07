import * as React from 'react'
import { Body, Container, Head, Heading, Html, Link, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  campaignTitle?: string
  categoryLabel?: string
  authorName?: string
  body?: string
  timingLabel?: string
  builderUrl?: string
  calendarUrl?: string
  flagged?: boolean
}

const Email = ({ campaignTitle, categoryLabel, authorName, body, timingLabel, builderUrl, calendarUrl, flagged }: Props) => (
  <Html lang="en">
    <Head />
    <Preview>New calendar idea for {campaignTitle || 'Jungle'}</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }}>
      <Container style={{ maxWidth: '560px', padding: '32px 28px' }}>
        <Heading>New calendar idea</Heading>
        <Text>A new public idea was submitted for {campaignTitle || 'Jungle'}.</Text>
        <Text><strong>Type:</strong> {categoryLabel || 'General promo'}</Text>
        {flagged && <Text style={{ color: '#dc2626', fontWeight: 'bold' }}>Flagged: this idea may contain offensive language. Review and remove it if needed.</Text>}
        {authorName && <Text><strong>From:</strong> {authorName}</Text>}
        {timingLabel && <Text><strong>Timing:</strong> {timingLabel}</Text>}
        <Text><strong>Idea:</strong></Text>
        <Text style={{ whiteSpace: 'pre-wrap' }}>{body || ''}</Text>
        <Text>It is already visible on the live calendar. A matching task has been added to the admin planner.</Text>
        {calendarUrl && <Text><Link href={calendarUrl}>View live calendar</Link></Text>}
        {builderUrl && <Link href={builderUrl}>Review or remove the idea</Link>}
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => `${data.flagged ? '[Flagged] ' : ''}New calendar idea — ${data.categoryLabel || 'General promo'}`,
  displayName: 'Calendar idea submitted',
  to: 'community@createracket.com',
  previewData: {
    campaignTitle: 'Jungle - Social Plan',
    categoryLabel: 'Creator collab',
    authorName: 'Alex',
    body: 'A short creator video introducing the new collection.',
    timingLabel: 'January 2027',
    builderUrl: 'https://createracket.com/campaign-reports',
    calendarUrl: 'https://createracket.com/report/jungle?view=calendar',
  },
} satisfies TemplateEntry
