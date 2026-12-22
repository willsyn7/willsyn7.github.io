import { Link, useNavigate } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent, PointerEvent } from 'react'
import { portfolioRoutes } from '../data/routes'
import { runTerminalCommand, terminalCommands, terminalFeatures } from '../data/terminal'

function CommandReference() {
  return (
    <dl className="command-reference">
      {terminalCommands.map(({ syntax, description }) => (
        <div key={syntax}><dt><code>{syntax}</code></dt><dd>{description}</dd></div>
      ))}
    </dl>
  )
}

function FeatureReference() {
  return (
    <ul className="terminal-feature-list">
      {terminalFeatures.map(({ title, commandName, href, diagramHref }) => (
        <li key={href}>
          <Link to={href}>{title}</Link> <code>{commandName}</code>
          {diagramHref && <Link to={diagramHref} aria-label={`Diagram for ${title}`}>Diagram</Link>}
        </li>
      ))}
    </ul>
  )
}

const terminalStorageKey = 'portfolio-terminal-v1'
const minHeight = 144
const defaultHeight = 320
const commandLimit = 160
const historyLimit = 50

type DockMode = 'open' | 'collapsed' | 'closed'

interface TerminalRecords {
  transcript: string[]
  history: string[]
}

interface DockPreferences extends TerminalRecords {
  mode: DockMode
  minimized?: boolean
  height: number
}

function readCommands(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.length <= commandLimit).slice(-historyLimit)
    : []
}

function saveDock(mode: DockMode, height: number, records: TerminalRecords) {
  try {
    sessionStorage.setItem(terminalStorageKey, JSON.stringify({ mode, height, ...records }))
  } catch {
    // Session storage is optional.
  }
}

export function TerminalDock({ openInitially }: { openInitially: boolean }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState<DockMode>(openInitially ? 'open' : 'collapsed')
  const [height, setHeight] = useState(defaultHeight)
  const [viewportHeight, setViewportHeight] = useState(860)
  const [records, setRecords] = useState<TerminalRecords>({ transcript: [], history: [] })
  const [storageReady, setStorageReady] = useState(false)
  const [command, setCommand] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const reopen = useRef<HTMLButtonElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const focusTarget = useRef<'input' | 'reopen' | null>(null)
  const recall = useRef<{ index: number; draft: string } | null>(null)
  const dragging = useRef<{ pointer: number; y: number; height: number } | null>(null)
  const open = mode === 'open'

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(terminalStorageKey) ?? 'null') as Partial<DockPreferences> | null
      if (saved) {
        if (saved.mode === 'open' || saved.mode === 'collapsed' || saved.mode === 'closed') setMode(saved.mode)
        else if (saved.minimized === false) setMode('open')
        if (typeof saved.height === 'number' && Number.isFinite(saved.height)) setHeight(saved.height)
        const history = readCommands(saved.history)
        setRecords({ history, transcript: Array.isArray(saved.transcript) ? readCommands(saved.transcript) : history })
      }
    } catch {
      // Keep the terminal usable when session storage is unavailable.
    }
    setStorageReady(true)
  }, [])

  useEffect(() => {
    if (openInitially) setMode('open')
  }, [openInitially])

  useEffect(() => {
    const viewport = window.visualViewport
    const root = document.documentElement
    const measure = () => {
      const available = viewport && viewport.scale === 1 ? viewport.height : window.innerHeight
      setViewportHeight(available)
      root.style.setProperty('--portfolio-viewport-height', `${available}px`)
    }
    measure()
    viewport?.addEventListener('resize', measure)
    window.addEventListener('resize', measure)
    return () => {
      viewport?.removeEventListener('resize', measure)
      window.removeEventListener('resize', measure)
      root.style.removeProperty('--portfolio-viewport-height')
    }
  }, [])

  useEffect(() => {
    if (storageReady) saveDock(mode, height, records)
  }, [mode, height, records, storageReady])

  useEffect(() => {
    if (focusTarget.current === 'input' && open) input.current?.focus()
    if (focusTarget.current === 'reopen' && mode === 'closed') reopen.current?.focus()
    focusTarget.current = null
  }, [mode, open])

  useEffect(() => {
    if (open && scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight
  }, [records.transcript, open])

  const maxHeight = Math.max(80, Math.min(900, Math.floor(viewportHeight * 0.7)))
  const minimum = Math.min(minHeight, maxHeight)
  const clampHeight = (value: number) => Math.max(minimum, Math.min(maxHeight, Math.round(value)))
  const visibleHeight = clampHeight(height)

  function startResize(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    event.preventDefault()
    dragging.current = { pointer: event.pointerId, y: event.clientY, height: visibleHeight }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function resize(event: PointerEvent<HTMLDivElement>) {
    const start = dragging.current
    if (start?.pointer === event.pointerId) setHeight(clampHeight(start.height + start.y - event.clientY))
  }

  function resizeWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const targets: Record<string, number> = {
      ArrowUp: visibleHeight + 24, ArrowDown: visibleHeight - 24, Home: minimum, End: maxHeight,
    }
    if (!Object.hasOwn(targets, event.key)) return
    event.preventDefault()
    setHeight(clampHeight(targets[event.key]))
  }

  function recallCommand(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
    if (!records.history.length) return
    event.preventDefault()
    const previous = recall.current ?? { index: records.history.length, draft: command }
    const next = Math.min(records.history.length, Math.max(0, previous.index + (event.key === 'ArrowUp' ? -1 : 1)))
    recall.current = { ...previous, index: next }
    setCommand(records.history[next] ?? previous.draft)
  }

  function openTerminal() {
    focusTarget.current = 'input'
    setMode('open')
  }

  function closeTerminal() {
    focusTarget.current = 'reopen'
    setMode('closed')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const entered = command.trim()
    if (!entered) return
    const result = runTerminalCommand(entered)
    const next = {
      history: [...records.history, entered].slice(-historyLimit),
      transcript: result.kind === 'clear' ? [] : [...records.transcript, entered].slice(-historyLimit),
    }
    recall.current = null
    setCommand('')
    setRecords(next)
    if (result.kind === 'navigate') {
      navigate(result.href)
    } else {
      input.current?.focus()
    }
  }

  if (mode === 'closed') {
    return (
      <div className="terminal-reopen">
        <button type="button" ref={reopen} onClick={openTerminal}>Open terminal</button>
      </div>
    )
  }

  return (
    <aside className="terminal-dock" aria-label="Portfolio terminal"
      style={open ? { '--terminal-dock-height': `${visibleHeight}px` } as CSSProperties : undefined}>
      {open && (
        <div className="terminal-resize" role="separator" tabIndex={0} aria-label="Terminal height"
          aria-controls="terminal-panel" aria-orientation="horizontal" aria-valuemin={minimum}
          aria-valuemax={maxHeight} aria-valuenow={visibleHeight} onKeyDown={resizeWithKeyboard}
          onPointerDown={startResize} onPointerMove={resize} onLostPointerCapture={() => { dragging.current = null }} />
      )}
      <div className="terminal-dock-header">
        <strong>Terminal</strong>
        <div className="terminal-controls">
          <button type="button" aria-expanded={open} aria-controls="terminal-panel"
            onClick={open ? () => setMode('collapsed') : openTerminal}>
            {open ? 'Collapse' : 'Expand'}
          </button>
          <button type="button" aria-label="Close terminal" onClick={closeTerminal}>Close</button>
        </div>
      </div>
      <section id="terminal-panel" className="portfolio-terminal" aria-label="OS Analytics command console" hidden={!open}>
        <div className="terminal-scroll" ref={scroll} tabIndex={records.transcript.length ? 0 : undefined}>
          <div className="terminal-output" role="log" aria-label="Command output">
            {records.transcript.map((entered, index) => {
              const result = runTerminalCommand(entered)
              return (
                <div key={index} className="terminal-entry">
                  <p><code>portfolio &gt; {entered}</code></p>
                  {result.kind === 'help' && <CommandReference />}
                  {result.kind === 'features' && <FeatureReference />}
                  {result.kind === 'message' && <p>{result.text}</p>}
                  {result.kind === 'navigate' && <p>Opened <Link to={result.href}>{result.href}</Link></p>}
                  {result.kind === 'skill' && (
                    <>
                      <p><Link to={result.href}>Open Projects filtered by {result.skill}</Link></p>
                      <ul className="terminal-feature-list">
                        {result.projects.map(({ title, href }) => <li key={href}><Link to={href}>{title}</Link></li>)}
                      </ul>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <form className="terminal-form" onSubmit={submit}>
          <span aria-hidden="true">portfolio &gt;</span>
          <input aria-label="Terminal command" ref={input} value={command} onKeyDown={recallCommand}
            onChange={(event) => setCommand(event.target.value)} maxLength={commandLimit}
            autoComplete="off" autoCapitalize="none" spellCheck={false} />
        </form>
      </section>
    </aside>
  )
}

export function TerminalPage() {
  return (
    <main className="portfolio-page">
      <header className="portfolio-page-intro">
        <h1>OS Analytics Terminal</h1>
        <p>Use the panel at the bottom of the page to open walkthroughs, view diagrams, or find projects by skill. <Link to={portfolioRoutes.documentation}>Read the command documentation</Link>.</p>
      </header>
      <noscript><p>Enable JavaScript to type commands, or use the links in <Link to={portfolioRoutes.documentation}>Documentation</Link>.</p></noscript>
    </main>
  )
}

export function DocumentationPage() {
  return (
    <main className="portfolio-page">
      <header className="portfolio-page-intro">
        <h1>OS Analytics Documentation</h1>
        <p>The terminal at the bottom of every page opens the same <Link to={portfolioRoutes['os-analytics']}>OS Analytics overview</Link>, feature walkthroughs, and diagrams linked here. Use a feature title or its command name.</p>
      </header>
      <section className="portfolio-page-intro" aria-labelledby="commands-title">
        <h2 id="commands-title">Commands</h2>
        <CommandReference />
      </section>
      <section className="portfolio-page-intro" aria-labelledby="feature-reference-title">
        <h2 id="feature-reference-title">Feature command names</h2>
        <FeatureReference />
      </section>
    </main>
  )
}
