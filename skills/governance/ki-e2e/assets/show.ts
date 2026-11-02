// Presentation mode for a site's browser tests, so their videos can go into tickets as evidence.
// From the ki-e2e skill: copy it into the site's e2e/ folder unchanged, so a later version can replace it.
// With KI_E2E_SHOW set, as the site's `e2e:show` script sets it, each step carries a plain-English caption across the
// bottom of the page, a pointer is drawn where the mouse is (headless browsers record none), drags glide, and the
// test pauses after each step so a viewer can follow. KI_E2E_SHOW=1 pauses 900 ms; a larger number sets the pause.
// Without it nothing is drawn and nothing waits: e2e's guidance is no sleeps, and ordinary runs keep to it.
import type { Browser } from '@e2e-dev/web'

const setting = process.env.KI_E2E_SHOW ?? ''
/** Presentation mode is on. */
export const SHOW = setting !== '' && setting !== '0'
/** How long each step stays on screen in presentation mode, in milliseconds. */
const PAUSE = Number(setting) > 1 ? Number(setting) : 900

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Runs in each page before its own scripts: the caption bar and the drawn pointer. */
function overlay() {
  const install = () => {
    if (document.getElementById('ki-e2e-caption')) return
    const caption = document.createElement('div')
    caption.id = 'ki-e2e-caption'
    Object.assign(caption.style, {
      position: 'fixed',
      left: '50%',
      bottom: '24px',
      transform: 'translateX(-50%)',
      maxWidth: '86vw',
      padding: '12px 22px',
      borderRadius: '10px',
      background: 'rgba(20, 35, 31, 0.92)',
      color: '#fffefa',
      font: '600 20px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
      zIndex: '2147483647',
      pointerEvents: 'none',
      textAlign: 'center',
      display: 'none'
    })
    const pointer = document.createElement('div')
    pointer.id = 'ki-e2e-pointer'
    Object.assign(pointer.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: '18px',
      height: '18px',
      margin: '-9px 0 0 -9px',
      borderRadius: '50%',
      background: 'rgba(230, 159, 0, 0.55)',
      border: '2px solid #e69f00',
      zIndex: '2147483647',
      pointerEvents: 'none',
      transition: 'transform 80ms',
      display: 'none'
    })
    document.documentElement.append(caption, pointer)
    addEventListener(
      'pointermove',
      (event) => {
        const e = event as PointerEvent
        pointer.style.display = 'block'
        pointer.style.left = `${e.clientX}px`
        pointer.style.top = `${e.clientY}px`
      },
      true
    )
    addEventListener('pointerdown', () => (pointer.style.transform = 'scale(0.7)'), true)
    addEventListener('pointerup', () => (pointer.style.transform = 'scale(1)'), true)
    const remembered = sessionStorage.getItem('ki-e2e-caption')
    if (remembered) {
      caption.textContent = remembered
      caption.style.display = 'block'
    }
  }
  if (document.documentElement) install()
  else addEventListener('DOMContentLoaded', install)
}

/** The scene title still to show: it waits for the first step to open a page. */
let pendingTitle: string | null = null
/** The small line above each scene title, naming the site; KI_E2E_SHOW_SITE sets it, else the first test sets it. */
let kicker = process.env.KI_E2E_SHOW_SITE ?? ''

/**
 * In presentation mode, draws the caption bar and pointer on every page the test opens, and queues a title card
 * for the scene, shown once the first page has loaded. Call it first in a test, before `app.open`.
 */
export async function present(browser: Browser, title: string, site?: string): Promise<void> {
  if (!SHOW) return
  pendingTitle = title
  if (site) kicker = site
  await browser.addInitScript(overlay)
}

/** A title card across the whole page, naming the scene, held for a moment and then lifted. */
async function titleCard(browser: Browser, title: string): Promise<void> {
  await browser.evaluate(([t, k]: [string, string]) => {
    const card = document.createElement('div')
    card.id = 'ki-e2e-title'
    Object.assign(card.style, {
      position: 'fixed',
      inset: '0',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '14px',
      background: 'rgba(20, 35, 31, 0.94)',
      color: '#fffefa',
      zIndex: '2147483647',
      textAlign: 'center',
      padding: '40px',
      transition: 'opacity 400ms'
    })
    const line = document.createElement('div')
    line.textContent = k
    Object.assign(line.style, {
      font: '500 14px/1 system-ui, sans-serif',
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: '#a8bfb0'
    })
    const heading = document.createElement('div')
    heading.textContent = t
    Object.assign(heading.style, { font: '500 40px/1.2 Georgia, serif', maxWidth: '900px' })
    card.append(line, heading)
    document.documentElement.append(card)
    return null
  }, [title, kicker])
  await wait(2200)
  await browser.evaluate(() => {
    const card = document.getElementById('ki-e2e-title')
    if (card) card.style.opacity = '0'
    return null
  })
  await wait(450)
  await browser.evaluate(() => {
    document.getElementById('ki-e2e-title')?.remove()
    return null
  })
}

/** Sets the caption the video shows, kept across page loads within the test. */
async function caption(browser: Browser, text: string): Promise<void> {
  await browser.evaluate((t: string) => {
    // Before the first page opens there is no storage or caption bar yet; the caption is set again after the step.
    try {
      sessionStorage.setItem('ki-e2e-caption', t)
    } catch {}
    const el = document.getElementById('ki-e2e-caption')
    if (el) {
      el.textContent = t
      el.style.display = 'block'
    }
    return null
  }, text)
}

/**
 * One step a person would recognise: its title is the video's caption in presentation mode,
 * and the test pauses after it there. Outside presentation mode it simply runs.
 */
export async function step(browser: Browser, title: string, body: () => Promise<void>): Promise<void> {
  if (!SHOW) return body()
  // The caption comes first, so the viewer reads what is about to happen, then sees it happen.
  await caption(browser, title)
  await wait(PAUSE / 3)
  await body()
  if (pendingTitle) {
    const scene = pendingTitle
    pendingTitle = null
    await titleCard(browser, scene)
  }
  // Again after the step, for a step that opened a new page.
  await caption(browser, title)
  await wait(PAUSE)
}

/** A drag from one point to another: one move each way normally, gliding in small moves in presentation mode. */
export async function drag(
  browser: Browser,
  from: { x: number; y: number },
  to: { x: number; y: number }
): Promise<void> {
  await browser.mouse.move(from.x, from.y)
  if (SHOW) await wait(250)
  await browser.mouse.down()
  const moves = SHOW ? 24 : 2
  for (let i = 1; i <= moves; i++) {
    await browser.mouse.move(from.x + ((to.x - from.x) * i) / moves, from.y + ((to.y - from.y) * i) / moves)
    if (SHOW) await wait(25)
  }
  await browser.mouse.up()
}
