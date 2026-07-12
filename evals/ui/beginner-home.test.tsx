import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { App } from '../../ui/src/App'
import { beginnerEmployerHmoPacket } from '../../ui/src/packet'

describe('beginner learning hub', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('explains the coverage categories and progressively projects the canonical packet', async () => {
    const user = userEvent.setup()
    render(<App initialPacket />)

    expect(screen.getByRole('heading', { name: /understand your health coverage/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'PhilHealth' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'HMO' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Private health insurance' })).toBeVisible()
    expect(screen.getByRole('button', { name: /understand my company hmo/i })).toBeVisible()
    expect(screen.getByText(/do not submit patient records/i)).toBeVisible()

    expect(screen.getByText(/an employer hmo is a benefit arrangement/i)).toBeVisible()
    expect(screen.getByText(/ask hr for the exact plan name/i)).toBeVisible()
    expect(screen.getByText(/needs current verification/i)).toBeVisible()

    await user.click(screen.getByRole('button', { name: /review evidence gaps/i }))
    expect(screen.getByText('plan name')).toBeVisible()
    expect(screen.getByText(/the workflow can explain the category/i)).toBeVisible()

    await user.click(screen.getByRole('button', { name: /prepare my handoff/i }))
    expect(screen.getByText('HR benefits administrator')).toBeVisible()
    expect(screen.getByText(/what is the exact hmo and plan name/i)).toBeVisible()
  })

  it('shows pending, running, and success while using the companion packet', async () => {
    let resolveSession!: (response: Response) => void
    let resolveAction!: (response: Response) => void
    const session = new Promise<Response>((resolve) => { resolveSession = resolve })
    const action = new Promise<Response>((resolve) => { resolveAction = resolve })
    vi.spyOn(globalThis, 'fetch').mockReturnValueOnce(session).mockReturnValueOnce(action)
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /understand my company hmo/i }))
    expect(screen.getByRole('status')).toHaveTextContent(/preparing a private local session/i)

    resolveSession(new Response(JSON.stringify({ ok: true, csrfToken: 'csrf-token' }), { status: 200 }))
    expect(await screen.findByText(/preparing your local learning packet/i)).toBeVisible()

    resolveAction(new Response(JSON.stringify({
      ok: true,
      data: { state: 'success', packet: { ...beginnerEmployerHmoPacket, query: 'I need to understand my company HMO.' } },
    }), { status: 200 }))
    expect(await screen.findByText(/learning packet is ready/i)).toBeVisible()
    expect(screen.getByText(/an employer hmo is a benefit arrangement/i)).toBeVisible()
  })

  it('offers retry while offline and announces recovery after success', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('fetch failed'))
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'csrf-token' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        ok: true, data: { state: 'success', packet: beginnerEmployerHmoPacket },
      }), { status: 200 }))
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /understand my company hmo/i }))
    expect(await screen.findByText(/local companion is offline/i)).toBeVisible()
    expect(screen.queryByText(/an employer hmo is a benefit arrangement/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /retry connection/i }))
    expect(await screen.findByText(/connection recovered.*learning packet is ready/i)).toBeVisible()
    expect(screen.getByText(/an employer hmo is a benefit arrangement/i)).toBeVisible()
  })

  it('shows a safe refusal without replacing an existing packet', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'csrf-token' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        ok: false, data: { state: 'refusal', safeNextStep: 'Remove personal health details.' },
      }), { status: 422 }))
    const user = userEvent.setup()
    render(<App initialPacket />)

    await user.click(screen.getByRole('button', { name: /understand my company hmo/i }))
    expect(await screen.findByText(/cannot be handled safely here/i)).toBeVisible()
    expect(screen.getByText(/an employer hmo is a benefit arrangement/i)).toBeVisible()
  })

  it('submits the employer HMO intent through the typed action boundary', async () => {
    const user = userEvent.setup()
    const runAction = vi.fn().mockResolvedValue({
      ok: true,
      data: {
      state: 'success',
      route: ['coverage-intake', 'coverage-navigator'],
      packet: beginnerEmployerHmoPacket,
      runId: 'run-001',
      reused: false,
      },
    })
    render(<App runAction={runAction} />)

    await user.clear(screen.getByLabelText(/what do you want to understand/i))
    await user.type(screen.getByLabelText(/what do you want to understand/i), 'Help me understand my employer HMO.')
    await user.click(screen.getByRole('button', { name: /understand my company hmo/i }))

    expect(await screen.findByText(/a clear place to begin/i)).toBeVisible()
    expect(runAction).toHaveBeenCalledWith(expect.any(String), 'Help me understand my employer HMO.', expect.any(Function))
    expect(screen.getByText(/learning packet is ready/i)).toBeVisible()
  })

  it('has no automatically detectable accessibility violations in the primary packet state', async () => {
    render(<App initialPacket />)
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false } } })
    expect(result.violations).toEqual([])
  })

  it('rejects a malformed successful companion packet instead of rendering it', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ csrfToken: 'csrf-token' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        ok: true, data: { state: 'success', packet: { query: 'company HMO' } },
      }), { status: 200 }))
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /understand my company hmo/i }))
    expect(await screen.findByText(/local companion is offline/i)).toBeVisible()
    expect(screen.queryByRole('heading', { name: /a clear place to begin/i })).not.toBeInTheDocument()
  })
})
