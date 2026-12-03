import { expect, mock, test, type TestBody } from 'claude-code/testing'

const NOW = Date.parse('2026-12-03T12:00:00Z')

const PANE = {
  plugin: 'faces-dashboard',
  component: 'Pane',
  requestId: 'faces-dashboard',
  props: {
    title: 'Faces',
    isFocused: false,
    bodyColumns: 100,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

// What the engine stamps on a typed /faces.
const RUN_FACES = { command: 'faces', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 100 } } as const

type On = Parameters<TestBody>[1]

// Stands in for the engine beneath the mod; `shown` says whether the pane is the tab in front.
function engine(on: On, shown: () => boolean) {
  const opens: string[] = []
  const closes: string[] = []
  const clock = mock.clock(on, { now: NOW })
  on('command.register', () => ({ value: { command: 'faces' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.panes', () => ({ value: [{ id: 'faces-dashboard', title: 'Faces', isShown: shown(), isFocused: false, isPlaced: true }] }))
  on('ui.open', (_, e) => {
    opens.push(e.id)
    return { value: { isPlaced: true } }
  })
  on('ui.close', (_, e) => {
    closes.push(e.id)
    return { value: undefined }
  })

  return { clock, opens, closes }
}

test('/faces opens the pane, and closes it when it is the tab in front', async ($, on) => {
  let shown = false
  const { opens, closes } = engine(on, () => shown)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect((await $.command.run(RUN_FACES))?.text).toBe('Faces dashboard opened.')
  expect(opens).toEqual(['faces-dashboard'])
  shown = true
  expect((await $.command.run(RUN_FACES))?.text).toBe('Faces dashboard closed.')
  expect(closes).toEqual(['faces-dashboard'])
})

test('the pane starts empty and shows when it was refreshed', async ($, on) => {
  engine(on, () => false)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: 'Nothing here yet.' })).toBeDefined()
  await ui.press({ key: 'refresh' })
  expect(await ui.find({ type: 'Text', text: /^Refreshed at / })).toBeDefined()
  await ui.unmount()
})
