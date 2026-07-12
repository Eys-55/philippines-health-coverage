import { useRef, useState } from 'react'

import { startEmployerHmoIntake, type ActionEnvelope } from './api'
import { beginnerEmployerHmoPacket, type CoveragePacket } from './packet'

type RunAction = (idempotencyKey: string, intent: string, onRunning: () => void) => Promise<ActionEnvelope>
type AppProps = { initialPacket?: boolean; runAction?: RunAction }

const basics = [
  ['01', 'PhilHealth', 'The public health insurance anchor. PhilHealth alone verifies personal eligibility, benefits, and claims.'],
  ['02', 'HMO', 'A private coverage and service arrangement, sometimes offered through work. Current terms and networks need direct verification.'],
  ['03', 'Private health insurance', 'A separate private coverage category. Insurers and licensed advisers handle personal policy and purchase questions.'],
]

const sourceSummary = (source: unknown, index: number) => {
  if (!source || typeof source !== 'object') return `Source ${index + 1}: project-validated public evidence`
  const record = source as Record<string, unknown>
  return [record.source_role ?? record.authority_role ?? `Source ${index + 1}`, record.supports, record.cannot_prove]
    .filter(Boolean).map(String).join(' — ')
}

function PacketResult({ packet }: { packet: CoveragePacket }) {
  const [evidenceOpen, setEvidenceOpen] = useState(false)
  const [handoffOpen, setHandoffOpen] = useState(false)

  return (
    <section className="result" id="result" aria-labelledby="result-title">
      <p className="eyebrow">Your learning packet</p>
      <div className="result-heading">
        <div>
          <h2 id="result-title">A clear place to begin</h2>
          <p className="summary">{packet.plain_language_summary}</p>
        </div>
        <div className="freshness"><span aria-hidden="true" /> Needs current verification</div>
      </div>
      <div className="next-step">
        <p>One safe next step</p>
        <strong>{packet.user_next_step}</strong>
      </div>
      <div className="disclosures">
        <div>
          <button type="button" aria-expanded={evidenceOpen} onClick={() => setEvidenceOpen((open) => !open)}>
            Review evidence gaps <span aria-hidden="true">{evidenceOpen ? '−' : '+'}</span>
          </button>
          {evidenceOpen && <div className="disclosure-body">
            <p>{packet.confidence_boundary}</p>
            <h3>Categories in this packet</h3>
            <ul>{packet.entities_or_categories.map((category) => <li key={category}>{category}</li>)}</ul>
            <h3>Public evidence roles</h3>
            {packet.sources_used.length > 0
              ? <ul>{packet.sources_used.map((source, index) => <li key={index}>{sourceSummary(source, index)}</li>)}</ul>
              : <p>No claim-specific source is attached to this introductory packet; verify current plan facts with the named human reviewer.</p>}
            <ul>{packet.evidence_gaps.map((gap) => <li key={gap}>{gap}</li>)}</ul>
            <p className="boundary">Freshness boundary: {packet.source_freshness.claim_boundary}</p>
            <p>Checked through: {packet.source_freshness.newest_checked_at ?? 'No current personal-plan date available'}</p>
            <p>Optional route provenance: {packet.route_taken.join(' → ')} via the standalone Health CLI.</p>
            <h3>Blocked decisions</h3>
            <ul>{packet.blocked_decisions.map((decision) => <li key={decision}>{decision}</li>)}</ul>
          </div>}
        </div>
        <div>
          <button type="button" aria-expanded={handoffOpen} onClick={() => setHandoffOpen((open) => !open)}>
            Prepare my handoff <span aria-hidden="true">{handoffOpen ? '−' : '+'}</span>
          </button>
          {handoffOpen && <div className="disclosure-body">
            <p>{packet.handoff_packet.reason}</p>
            <p>Recommended reviewers: {packet.recommended_human_reviewer.join(', ')}</p>
            <ul>{packet.handoff_packet.reviewer_roles.map((role) => <li key={role}>{role}</li>)}</ul>
            <ol>{packet.handoff_packet.questions.map((question) => <li key={question}>{question}</li>)}</ol>
            <h3>Documents to request</h3>
            <ul>{packet.handoff_packet.documents_to_request.map((document) => <li key={document}>{document}</li>)}</ul>
            <h3>Keep private</h3>
            <ul>{packet.handoff_packet.do_not_submit.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>}
        </div>
      </div>
    </section>
  )
}

export function App({ initialPacket = false, runAction = startEmployerHmoIntake }: AppProps) {
  const [packet, setPacket] = useState<CoveragePacket | null>(initialPacket ? beginnerEmployerHmoPacket : null)
  const [intent, setIntent] = useState('I need to understand my company HMO.')
  const [state, setState] = useState<'idle' | 'pending' | 'running' | 'success' | 'refusal' | 'offline'>('idle')
  const [recovered, setRecovered] = useState(false)
  const runIdentity = useRef({ intent: '', key: '' })

  const start = async () => {
    const wasOffline = state === 'offline'
    setState('pending')
    try {
      const normalizedIntent = intent.trim()
      if (runIdentity.current.intent !== normalizedIntent) {
        runIdentity.current = { intent: normalizedIntent, key: `browser-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}` }
      }
      const result = await runAction(runIdentity.current.key, normalizedIntent, () => setState('running'))
      if (result.ok && result.data?.state === 'success' && result.data.packet) {
        setPacket(result.data.packet)
        setRecovered(wasOffline)
        setState('success')
        requestAnimationFrame(() => {
          const result = document.querySelector('#result')
          if (result && 'scrollIntoView' in result) result.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      } else {
        setState('refusal')
      }
    } catch {
      setState('offline')
    }
  }

  return <>
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Coverage Guide home"><span>Coverage</span> Guide</a>
      <a href="#basics">Learn the basics</a>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Philippine health coverage, made clearer</p>
          <h1>Understand your health coverage without the guesswork.</h1>
          <p className="dek">Learn what each kind of coverage does, find the right questions, and know who can verify the details.</p>
          <label className="intent-field">
            <span>What do you want to understand?</span>
            <textarea value={intent} onChange={(event) => setIntent(event.target.value)} maxLength={500} />
          </label>
          <button aria-label="Understand my company HMO — Prepare my company HMO guide" className="primary" type="button" onClick={start} disabled={!intent.trim() || state === 'pending' || state === 'running'}>Prepare my company HMO guide <span aria-hidden="true">→</span></button>
          {state !== 'idle' && <div className={`action-status ${state}`} role="status" aria-live="polite">
            {state === 'pending' && 'Preparing a private local session…'}
            {state === 'running' && 'Preparing your local learning packet…'}
            {state === 'success' && `${recovered ? 'Connection recovered. ' : ''}Your learning packet is ready from validated project contracts. Your harness remains the workflow authority.`}
            {state === 'refusal' && 'This request cannot be handled safely here. Remove personal health details and try an educational question.'}
            {state === 'offline' && <>The local companion is offline. Your packet was not changed. <button type="button" onClick={start}>Retry connection</button></>}
          </div>}
        </div>
        <aside className="guide-mark" aria-label="How this guide helps">
          <div className="rings" aria-hidden="true"><i /><i /><i /></div>
          <p>Public evidence<br />Plain language<br />Human verification</p>
        </aside>
      </section>

      <section className="safety" aria-label="Privacy boundary">
        <strong>Keep personal health details private.</strong>
        <span>Do not submit patient records, medical documents, claim forms, or sensitive identifiers.</span>
      </section>

      <section className="basics" id="basics" aria-labelledby="basics-title">
        <div className="section-intro"><p className="eyebrow">Start with the basics</p><h2 id="basics-title">Three categories, three different roles.</h2></div>
        <div className="basics-list">{basics.map(([number, title, copy]) => <article key={title}>
          <span>{number}</span><h3>{title}</h3><p>{copy}</p>
        </article>)}</div>
      </section>

      <section className="capabilities" aria-labelledby="capabilities-title">
        <div><p className="eyebrow">What you can safely do here</p><h2 id="capabilities-title">Learn, compare the facts, and prepare better questions.</h2></div>
        <ul>
          <li><span>Understand a coverage category</span><small>Available now</small></li>
          <li><span>Identify who can verify a detail</span><small>Available now</small></li>
          <li><span>Inspect evidence and its limits</span><small>Guided research</small></li>
          <li><span>Compare unlike coverage types</span><small>Educational only</small></li>
        </ul>
      </section>
      {packet && <PacketResult packet={packet} />}
    </main>
    <footer><p>Educational guidance from public evidence—not medical advice or a coverage decision.</p></footer>
  </>
}
