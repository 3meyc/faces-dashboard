import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

const PANE = 'faces-dashboard'
const TITLE = 'Faces'

const refreshedAt = atom({ plugin: 'faces-dashboard', key: 'refreshedAt' } as const, 0)

// /faces toggles the pane, since the app's toolbar takes no buttons from mods. A
// pane behind another tab is brought forward rather than closed.
async function togglePane($: EngineInterface) {
  const panes = await $.ui.panes().catch(() => [])
  if (panes.some(pane => pane.id === PANE && pane.isShown)) {
    await $.ui.close({ id: PANE })
    return 'Faces dashboard closed.'
  }
  await $.ui.open({ id: PANE, title: TITLE })

  return 'Faces dashboard opened.'
}

// The engine's clock, not Date.now(), so a test can set the time.
async function refresh($: EngineInterface) {
  const now = await $.clock.now()
  await update($, refreshedAt, () => now)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await $.command.register({ name: 'faces', description: 'Show or hide the Faces dashboard pane' })

    return started
  })

  on('command.run', { command: 'faces' }, async $ => ({ text: await togglePane($) }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const at = await read($, refreshedAt)

    return (
      <Box flexDirection="column" gap="sm" padding={1}>
        <Text bold>Faces dashboard</Text>
        <Text dimColor>{at === 0 ? 'Nothing here yet.' : `Refreshed at ${new Date(at).toLocaleTimeString()}`}</Text>
        <Button key="refresh" label="Refresh" onPress={() => refresh($)} />
      </Box>
    )
  })
}
