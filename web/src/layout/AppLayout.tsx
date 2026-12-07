import { AppShell, Group, Text, Title, UnstyledButton } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { NavLink, Outlet } from 'react-router'

import classes from './AppLayout.module.css'

const navItems = [
  { to: '/', label: 'Home', icon: '🏠' },
  { to: '/accounts', label: 'Accounts', icon: '💳' },
  { to: '/budget', label: 'Budget', icon: '📊' },
  { to: '/debt', label: 'Debt', icon: '📉' },
  { to: '/calendar', label: 'Calendar', icon: '📅' },
]

function NavItems({ vertical }: { vertical: boolean }) {
  return navItems.map((item) => (
    <UnstyledButton
      key={item.to}
      component={NavLink}
      to={item.to}
      end={item.to === '/'}
      className={vertical ? classes.sideLink : classes.tabLink}
    >
      <span aria-hidden>{item.icon}</span>
      <Text size={vertical ? 'sm' : 'xs'} component="span">
        {item.label}
      </Text>
    </UnstyledButton>
  ))
}

// Mobile: header + bottom tab bar (thumb-friendly on iPhone).
// Desktop: header + sidebar.
export function AppLayout() {
  const isDesktop = useMediaQuery('(min-width: 48em)', true)

  return (
    <AppShell
      header={{ height: 56 }}
      navbar={isDesktop ? { width: 220, breakpoint: 'sm' } : undefined}
      footer={isDesktop ? undefined : { height: 64 }}
      padding="md"
    >
      <AppShell.Header className={classes.header}>
        <Group h="100%" px="md">
          <img src="/logo.svg" alt="" width={28} height={28} />
          <Title order={4}>BudgetOurLife</Title>
        </Group>
      </AppShell.Header>

      {isDesktop ? (
        <AppShell.Navbar p="sm">
          <NavItems vertical />
        </AppShell.Navbar>
      ) : (
        <AppShell.Footer className={classes.tabBar}>
          <NavItems vertical={false} />
        </AppShell.Footer>
      )}

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
