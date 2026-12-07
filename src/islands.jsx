// React Bits "islands" for the Ardentel Group site.
// The pages are plain HTML and read fine with no JavaScript. This file finds
// hooks in that HTML and mounts React Bits components on top of it.
// Components come from React Bits (reactbits.dev, MIT + Commons Clause), in src/rb/.
import { createRoot } from 'react-dom/client';
import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import BlurText from './rb/BlurText.jsx';
import CountUp from './rb/CountUp.jsx';
import SpotlightCard from './rb/SpotlightCard.jsx';
import Magnet from './rb/Magnet.jsx';
import './islands.css';

// Heavy effects load only on pages that use them.
const LightRays = lazy(() => import('./rb/LightRays.jsx'));
const Threads = lazy(() => import('./rb/Threads.jsx'));
const DotGrid = lazy(() => import('./rb/DotGrid.jsx'));
const LogoLoop = lazy(() => import('./rb/LogoLoop.jsx'));

const MINT = '#3ee6a0';
const MINT_RGB = [62 / 255, 230 / 255, 160 / 255];
const CORAL_RGB = [255 / 255, 107 / 255, 74 / 255];

const mq = q => (typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : false);
const reduce = mq('(prefers-reduced-motion: reduce)');
const fine = mq('(hover: hover) and (pointer: fine)');
const narrow = mq('(max-width: 900px)');

const mount = (host, element) => createRoot(host).render(<Suspense fallback={null}>{element}</Suspense>);

// Moves an existing DOM node into a React-rendered wrapper, so the original
// markup, links and listeners stay exactly as authored.
function Adopt({ node, className }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    ref.current.appendChild(node);
  }, [node]);
  return <div ref={ref} className={className} />;
}

function wrapInPlace(el, render) {
  const host = document.createElement('div');
  host.className = 'rb-host';
  el.parentNode.insertBefore(host, el);
  el.remove();
  mount(host, render(el));
  return host;
}

// 1. Backgrounds: <div data-rb-bg="rays|threads|dots">
function backgrounds() {
  document.querySelectorAll('[data-rb-bg]').forEach(host => {
    const kind = host.dataset.rbBg;
    if (kind === 'rays') {
      mount(
        host,
        <LightRays
          raysOrigin="top-left"
          raysColor={MINT}
          raysSpeed={0.5}
          lightSpread={0.9}
          rayLength={narrow ? 1.6 : 2.4}
          raySharpness={0.3}
          glow={0.5}
          haze={0.18}
          intensity={0.75}
          followMouse={fine}
          mouseInfluence={0.05}
          cursorShadow={false}
          clickPulse={false}
          fadeDistance={1.1}
          opacity={0.85}
          maxDevicePixelRatio={1.5}
        />
      );
    } else if (kind === 'threads') {
      mount(
        host,
        <Threads
          color={MINT_RGB}
          accentColor={CORAL_RGB}
          amplitude={1.1}
          distance={0.3}
          lineCount={narrow ? 28 : 46}
          thickness={0.5}
          speed={0.3}
          angle={18}
          brightness={1.1}
          opacity={0.55}
          enableMouseInteraction={false}
        />
      );
    } else if (kind === 'dots') {
      mount(
        host,
        <DotGrid
          dotSize={3}
          gap={22}
          baseColor="#14402f"
          activeColor={MINT}
          proximity={130}
          strength={0.8}
          shockRadius={220}
          shockStrength={3}
          glow={0.4}
          opacity={0.9}
          mouseInteraction={fine}
        />
      );
    }
  });
}

// 2. Headings: one text reveal, reused for every page heading.
function headings() {
  document.querySelectorAll('main h1, main h2').forEach(h => {
    if (h.children.length || h.closest('[data-rb-skip]')) return;
    const text = h.textContent.trim().replace(/\s+/g, ' ');
    if (!text) return;
    h.textContent = '';
    mount(
      h,
      <BlurText
        text={text}
        className="rb-blur"
        animateBy="words"
        direction="top"
        delay={h.tagName === 'H1' ? 60 : 45}
        stepDuration={0.32}
        blur={8}
        distance={14}
        threshold={0.2}
      />
    );
  });
}

// 3. Numbers count up when they come into view.
function numbers() {
  document.querySelectorAll('.stats b, .trust b').forEach(b => {
    const first = b.firstChild;
    if (!first || first.nodeType !== 3) return;
    const m = first.nodeValue.match(/^(\D*?)(\d+)(.*)$/s);
    if (!m) return;
    const [, prefix, digits, suffix] = m;
    const to = Number(digits);
    const host = document.createElement('span');
    host.className = 'rb-count';
    b.replaceChild(host, first);
    mount(host, <CountUp from={reduce ? to : 0} to={to} prefix={prefix} suffix={suffix} duration={1.4} />);
  });
}

// 4. Product and service cards get a spotlight that follows the pointer.
function cards() {
  document.querySelectorAll('.pcard, .svc').forEach(card => {
    const dark = card.classList.contains('pc-dark');
    const isProduct = card.classList.contains('pcard');
    const surface = getComputedStyle(card).backgroundColor;
    wrapInPlace(card, node => (
      <SpotlightCard
        className={`rb-spot ${isProduct ? 'rb-spot--product' : 'rb-spot--service'}`}
        theme={dark ? 'dark' : 'light'}
        spotlightColor={dark ? MINT : '#00a86b'}
        intensity={dark ? 0.22 : 0.5}
        spotlightSize={isProduct ? 320 : 220}
        borderGlow={dark ? 0.7 : 0.45}
        style={{
          '--spotlight-card-surface': surface,
          '--spotlight-card-border': dark ? 'rgba(62,230,160,.14)' : 'transparent',
          '--spotlight-card-shadow': 'none'
        }}
      >
        <Adopt node={node} className="rb-adopt" />
      </SpotlightCard>
    ));
  });
}

// 5. Main calls to action lean toward the pointer (mouse only).
function magnets() {
  if (!fine || reduce) return;
  document.querySelectorAll('.hero .btn.solid, .phero .btn.solid, .cta-card .btn.solid').forEach(btn => {
    const host = wrapInPlace(btn, node => (
      <Magnet padding={60} magnetStrength={6} maxOffset={10}>
        <Adopt node={node} className="rb-adopt-inline" />
      </Magnet>
    ));
    host.classList.add('rb-host--inline');
  });
}

// 6. A scrolling strip built from a plain list: <ul data-rb-loop>
function loops() {
  document.querySelectorAll('ul[data-rb-loop]').forEach(ul => {
    const items = [...ul.querySelectorAll('li')].map(li => li.textContent.trim());
    const label = ul.getAttribute('aria-label') || 'List';
    const host = document.createElement('div');
    host.className = 'rb-loop';
    ul.replaceWith(host);
    mount(
      host,
      <LogoLoop
        logos={items.map(t => ({ node: <span className="rb-chip">{t}</span>, title: t }))}
        speed={reduce ? 0 : 36}
        gap={12}
        logoHeight={34}
        pauseOnHover
        fadeOut
        fadeOutWidth={0.08}
        draggable={false}
        ariaLabel={label}
      />
    );
  });
}

function start() {
  document.documentElement.classList.add('rb');
  backgrounds();
  headings();
  numbers();
  cards();
  magnets();
  loops();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
