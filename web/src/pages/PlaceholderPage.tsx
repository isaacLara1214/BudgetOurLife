import { Stack, Text, Title } from '@mantine/core'

export function PlaceholderPage({ title, phase }: { title: string; phase: string }) {
  return (
    <Stack>
      <Title order={2}>{title}</Title>
      <Text c="dimmed">Coming in {phase}.</Text>
    </Stack>
  )
}
