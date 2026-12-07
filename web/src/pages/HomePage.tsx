import { Badge, Card, Group, Loader, Stack, Text, Title } from '@mantine/core'
import { useEffect, useState } from 'react'

import { api } from '../api/client'
import type { components } from '../api/schema'

type Health = components['schemas']['Health']

type HealthState =
  | { kind: 'loading' }
  | { kind: 'ok'; health: Health }
  | { kind: 'degraded'; health: Health }
  | { kind: 'offline' }

function useApiHealth(): HealthState {
  const [state, setState] = useState<HealthState>({ kind: 'loading' })

  useEffect(() => {
    let cancelled = false
    api
      .GET('/api/healthz')
      .then(({ data, error }) => {
        if (cancelled) return
        // 503 responses arrive in `error` but still use the Health shape.
        const health = (data ?? error) as Health | undefined
        if (!health) setState({ kind: 'offline' })
        else setState({ kind: health.status === 'ok' ? 'ok' : 'degraded', health })
      })
      .catch(() => !cancelled && setState({ kind: 'offline' }))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}

export function HomePage() {
  const health = useApiHealth()

  return (
    <Stack>
      <Title order={2}>Welcome 👋</Title>
      <Text c="dimmed">
        Budgets, debts, and bills will show up here as each phase lands.
      </Text>

      <Card withBorder>
        <Group justify="space-between">
          <Text fw={500}>Server</Text>
          {health.kind === 'loading' && <Loader size="sm" />}
          {health.kind === 'ok' && <Badge color="green">API + database OK</Badge>}
          {health.kind === 'degraded' && <Badge color="yellow">Database unreachable</Badge>}
          {health.kind === 'offline' && <Badge color="red">API offline</Badge>}
        </Group>
        {health.kind === 'ok' && health.health.databaseTime && (
          <Text size="xs" c="dimmed" mt="xs">
            Database time: {new Date(health.health.databaseTime).toLocaleString()}
          </Text>
        )}
      </Card>
    </Stack>
  )
}
