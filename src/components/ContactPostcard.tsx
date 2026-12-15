import { ArrowLeft, ArrowUpRight, Check, Copy, Loader2, Send } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IDENTITY } from '../data/portfolio';
import type { Theme } from '../hooks/useTheme';
import { useSmoothScroll } from './SmoothScrollProvider';
import { useSound } from './SoundProvider';

const TOPICS = [
  'A new project',
  'Frontend / Mobile',
  'QA & testing',
  'Just saying hi',
] as const;

type Topic = (typeof TOPICS)[number];

interface ContactPostcardProps {
  open: boolean;
  onClose: () => void;
  theme: Theme;
  reducedMotion: boolean;
}

/**
 * Theme-aware perforated monochrome postage stamp with a live cursor-tracking eye
 * that flashes crimson red on click/hold.
 */
function LivePostageStamp({
  isDark,
  reducedMotion,
}: {
  isDark: boolean;
  reducedMotion: boolean;
}) {
  const stampRef = useRef<SVGSVGElement | null>(null);
  const irisGroupRef = useRef<SVGGElement | null>(null);
  const [angry, setAngry] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    const state = {
      mx: window.innerWidth * 0.5,
      my: window.innerHeight * 0.5,
      ox: 0,
      oy: 0,
    };
    let releaseTimer = 0;

    const onMove = (e: PointerEvent | MouseEvent) => {
      state.mx = e.clientX;
      state.my = e.clientY;
    };

    const onDown = () => {
      window.clearTimeout(releaseTimer);
      setAngry(true);
    };

    const onUp = () => {
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => setAngry(false), 260);
    };

    const tick = () => {
      const svg = stampRef.current;
      const iris = irisGroupRef.current;
      if (svg && iris) {
        const rect = svg.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = state.mx - cx;
        const dy = state.my - cy;
        const angle = Math.atan2(dy, dx);
        const dist = Math.min(1, Math.hypot(dx, dy) / 140);
        const tx = Math.cos(angle) * 5.2 * dist;
        const ty = Math.sin(angle) * 2.8 * dist;
        state.ox += (tx - state.ox) * 0.16;
        state.oy += (ty - state.oy) * 0.16;
        iris.setAttribute('transform', `translate(${state.ox.toFixed(2)}, ${state.oy.toFixed(2)})`);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(releaseTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [reducedMotion]);

  const ink = isDark ? '#F4F1EA' : '#161614';
  const stampBg = isDark ? '#1A1A1E' : '#FAF8F3';
  const scleraBg = isDark ? '#121216' : '#FFFFFF';
  const normalIrisFill = isDark ? 'rgba(244,241,234,0.16)' : 'rgba(22,22,20,0.14)';
  const normalPupilFill = isDark ? '#F4F1EA' : '#0A0A0A';
  const glintFill = angry ? '#FFFFFF' : isDark ? '#09090B' : '#FFFFFF';

  const eyePath = angry
    ? 'M 15 44 C 26 35, 50 37, 61 44 Q 38 52, 15 44 Z'
    : 'M 15 44 Q 38 29, 61 44 Q 38 59, 15 44 Z';

  return (
    <div className="relative flex items-start justify-end select-none" aria-hidden="true">
      {/* Overlapping Wavy Cancellation Postmark (SELANGOR · MALAYSIA) */}
      <svg
        width="136"
        height="74"
        viewBox="0 0 136 74"
        fill="none"
        className={`pointer-events-none absolute top-2 right-[54px] ${
          isDark ? 'opacity-45' : 'opacity-55'
        }`}
      >
        <circle cx="34" cy="37" r="24" stroke={ink} strokeWidth="1" strokeDasharray="2 1.5" />
        <circle cx="34" cy="37" r="19" stroke={ink} strokeWidth="0.75" />
        <text
          x="34"
          y="35"
          textAnchor="middle"
          fill={ink}
          fontSize="5.8"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.8"
        >
          SELANGOR
        </text>
        <text
          x="34"
          y="43"
          textAnchor="middle"
          fill={ink}
          fontSize="5.5"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.9"
        >
          MALAYSIA
        </text>
        {[22, 31, 40, 49].map((y) => (
          <path
            key={y}
            d={`M 60 ${y} Q 72 ${y - 4}, 84 ${y} T 108 ${y} T 132 ${y}`}
            stroke={ink}
            strokeWidth="1"
            fill="none"
          />
        ))}
      </svg>

      {/* Perforated Monochrome Postage Stamp */}
      <svg
        ref={stampRef}
        width="76"
        height="90"
        viewBox="0 0 76 90"
        fill="none"
        className="relative z-10 rotate-[2deg] drop-shadow-[0_2px_8px_rgba(0,0,0,0.16)]"
      >
        <rect
          x="3"
          y="3"
          width="70"
          height="84"
          fill={stampBg}
          stroke={ink}
          strokeWidth="1.4"
          strokeDasharray="3.2 2.4"
        />
        <rect x="8" y="8" width="60" height="74" stroke={ink} strokeOpacity="0.82" strokeWidth="0.9" />

        <text
          x="38"
          y="18"
          textAnchor="middle"
          fill={ink}
          fontSize="5.4"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.7"
        >
          SERI KEMBANGAN
        </text>

        <defs>
          <clipPath id="stamp-eye-clip">
            <path d={eyePath} />
          </clipPath>
        </defs>

        <path d={eyePath} fill={scleraBg} />
        <g clipPath="url(#stamp-eye-clip)">
          <g ref={irisGroupRef}>
            <circle
              cx="38"
              cy="44"
              r="7.2"
              fill={angry ? '#DC2626' : normalIrisFill}
              stroke={angry ? '#EF4444' : ink}
              strokeWidth="1.2"
            />
            <circle
              cx="38"
              cy="44"
              r={angry ? '2.4' : '3.6'}
              fill={angry ? '#050507' : normalPupilFill}
            />
            <circle cx="36.8" cy="42.8" r="1" fill={glintFill} />
          </g>
        </g>
        <path d={eyePath} stroke={ink} strokeWidth="1.45" fill="none" />

        <text
          x="14"
          y="75"
          fill={ink}
          fontSize="6.5"
          fontWeight="600"
          fontFamily="JetBrains Mono, monospace"
        >
          MY · 26
        </text>
        <text
          x="62"
          y="75"
          textAnchor="end"
          fill={ink}
          fontSize="6"
          fontFamily="JetBrains Mono, monospace"
        >
          AIR
        </text>
      </svg>
    </div>
  );
}

interface StrokePoint {
  x: number;
  y: number;
}

/**
 * Theme-aware HTML5 Canvas Signature Pad ("Sign here").
 * Stores drawn polylines so switching between Dark (#F4F1EA chalk) and Light (#0A0A0A ink)
 * instantly re-renders existing signature strokes in the active ink color.
 */
function SignaturePad({
  isDark,
  onSignChange,
}: {
  isDark: boolean;
  onSignChange?: (signed: boolean) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<StrokePoint[][]>([]);
  const [hasSignature, setHasSignature] = useState(false);
  const drawingRef = useRef<{
    active: boolean;
    currentStroke: StrokePoint[] | null;
  }>({ active: false, currentStroke: null });

  const inkColor = isDark ? '#F4F1EA' : '#0A0A0A';
  const inkColorRef = useRef(inkColor);
  inkColorRef.current = inkColor;

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = inkColorRef.current;
    ctx.fillStyle = inkColorRef.current;
    ctx.lineWidth = 1.85;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of strokesRef.current) {
      if (stroke.length === 0) continue;
      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke[0].x, stroke[0].y, 0.95, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        const prev = stroke[i - 1];
        const curr = stroke[i];
        const midX = (prev.x + curr.x) * 0.5;
        const midY = (prev.y + curr.y) * 0.5;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      const last = stroke[stroke.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    redrawAll();
  }, [isDark, redrawAll]);

  useEffect(() => {
    window.addEventListener('resize', redrawAll, { passive: true });
    return () => window.removeEventListener('resize', redrawAll);
  }, [redrawAll]);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const pt = getLocalCoords(e);
    const stroke: StrokePoint[] = [pt];
    strokesRef.current.push(stroke);
    drawingRef.current = { active: true, currentStroke: stroke };
    e.currentTarget.setPointerCapture(e.pointerId);

    redrawAll();

    if (!hasSignature) {
      setHasSignature(true);
      canvas.dataset.signed = 'true';
      onSignChange?.(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current.active || !drawingRef.current.currentStroke) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const stroke = drawingRef.current.currentStroke;
    const prev = stroke[stroke.length - 1];
    const next = getLocalCoords(e);
    stroke.push(next);

    const midX = (prev.x + next.x) * 0.5;
    const midY = (prev.y + next.y) * 0.5;

    ctx.strokeStyle = inkColorRef.current;
    ctx.lineWidth = 1.85;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current.active = false;
    drawingRef.current.currentStroke = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const clearSignature = () => {
    strokesRef.current = [];
    setHasSignature(false);
    if (canvasRef.current) {
      canvasRef.current.dataset.signed = 'false';
    }
    redrawAll();
    onSignChange?.(false);
  };

  return (
    <div className="mt-4">
      <div
        className={`relative h-[70px] w-full border-b ${
          isDark ? 'border-[#F4F1EA]/20' : 'border-[#161614]/30'
        }`}
      >
        {!hasSignature && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-2 left-1 font-mono text-[10px] tracking-[0.08em] uppercase ${
              isDark ? 'text-[#8E8E93]/75' : 'text-[#161614]/40'
            }`}
          >
            × Sign here with your cursor
          </span>
        )}
        <canvas
          ref={canvasRef}
          data-signed="false"
          data-ink={inkColor}
          data-cursor-interactive
          aria-label="Signature drawing pad"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-full w-full touch-none"
        />
      </div>
      <div
        className={`mt-1.5 flex items-center justify-between text-[11px] ${
          isDark ? 'text-[#8E8E93]' : 'text-[#161614]/55'
        }`}
      >
        <span className="font-mono text-[10px] tracking-[0.06em] uppercase">
          {hasSignature ? 'Signed in ink' : 'Optional signature'}
        </span>
        {hasSignature && (
          <button
            type="button"
            onClick={clearSignature}
            className={`cursor-pointer border-0 bg-transparent p-0 font-mono text-[10px] tracking-[0.06em] uppercase underline underline-offset-2 ${
              isDark
                ? 'text-[#F4F1EA]/75 hover:text-[#F4F1EA]'
                : 'text-[#161614]/70 hover:text-[#161614]'
            }`}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export function ContactPostcard({ open, onClose, theme, reducedMotion }: ContactPostcardProps) {
  const { acquireScrollLock, releaseScrollLock } = useSmoothScroll();
  const { playStamp, playTick } = useSound();
  const backBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isDark = theme === 'dark';

  const [topic, setTopic] = useState<Topic>('A new project');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const [signed, setSigned] = useState(false);
  const [signatureResetKey, setSignatureResetKey] = useState(0);
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [sending, setSending] = useState(false);
  const [dispatched, setDispatched] = useState(false);
  const [fallbackError, setFallbackError] = useState<string | null>(null);
  const [directEmailCopied, setDirectEmailCopied] = useState(false);

  const todayFormatted = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());
  }, []);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    acquireScrollLock('contact-postcard');
    requestAnimationFrame(() => backBtnRef.current?.focus());

    return () => {
      releaseScrollLock('contact-postcard');
      previousFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [acquireScrollLock, open, releaseScrollLock]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  const copyDirectEmail = () => {
    navigator.clipboard?.writeText(IDENTITY.email).catch(() => {});
    setDirectEmailCopied(true);
    window.setTimeout(() => setDirectEmailCopied(false), 2200);
  };

  const buildMailtoHref = () => {
    const cleanName = senderName.trim() || 'A visitor';
    const subject = `[Studio Postcard · ${topic}] From ${cleanName}`;
    const bodyLines = [
      `Hey Yusuf,`,
      ``,
      message.trim(),
      ``,
      `— ${cleanName}`,
      senderEmail.trim() ? `Reply to: ${senderEmail.trim()}` : '',
      `Topic: ${topic}`,
      signed ? `(Signed on studio postcard)` : '',
    ].filter(Boolean);

    return `mailto:${IDENTITY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      bodyLines.join('\n'),
    )}`;
  };

  const resetPostcard = () => {
    setSenderName('');
    setSenderEmail('');
    setMessage('');
    setTopic('A new project');
    setSigned(false);
    setSignatureResetKey((k) => k + 1);
    setErrors({});
    setDispatched(false);
    setFallbackError(null);
  };

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const cleanName = senderName.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMessage = message.trim();

    const nextErrors: { name?: string; email?: string; message?: string } = {};

    if (!cleanName) {
      nextErrors.name = 'Tell Yusuf your name so he knows who wrote.';
    }
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      nextErrors.email = 'Add a valid email address so Yusuf can write back.';
    }
    if (!cleanMessage) {
      nextErrors.message = 'Write a short note before sending the postcard.';
    }

    if (nextErrors.name || nextErrors.email || nextErrors.message) {
      setErrors(nextErrors);
      setFallbackError(null);
      return;
    }

    setErrors({});
    setFallbackError(null);

    const formattedSummary = [
      `STUDIO POSTCARD — ${todayFormatted}`,
      `Topic: ${topic}`,
      `From: ${cleanName} (${cleanEmail})`,
      `Signed: ${signed ? 'Yes (hand-signed on postcard)' : 'No'}`,
      ``,
      cleanMessage,
    ].join('\n');

    const accessKey = (import.meta.env.VITE_WEB3FORMS_KEY ?? '').trim();
    const hasConfiguredKey =
      Boolean(accessKey) && accessKey !== 'your_web3forms_access_key_here';

    if (!hasConfiguredKey) {
      navigator.clipboard?.writeText(formattedSummary).catch(() => {});
      setFallbackError(
        'Direct inbox delivery is not configured yet (VITE_WEB3FORMS_KEY missing). Your note was copied — send it directly via email below.',
      );
      return;
    }

    setSending(true);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Portfolio Postcard — ${topic} from ${cleanName}`,
          from_name: cleanName,
          email: cleanEmail,
          topic,
          message: cleanMessage,
          signed: signed ? 'Yes (hand-signed on postcard)' : 'No',
          botcheck,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };

      if (response.ok && data.success === true) {
        setDispatched(true);
        setFallbackError(null);
        playStamp();
      } else {
        navigator.clipboard?.writeText(formattedSummary).catch(() => {});
        setFallbackError(
          data.message ||
            "Couldn't deliver the postcard right now — your note was copied and is ready to send via email below.",
        );
      }
    } catch {
      navigator.clipboard?.writeText(formattedSummary).catch(() => {});
      setFallbackError(
        "Couldn't reach the delivery server right now — your note was copied and is ready to send via email below.",
      );
    } finally {
      setSending(false);
    }
  };

  // Theme-aware archival cardstock tokens
  const ruleLineColor = isDark ? 'rgba(244, 241, 234, 0.14)' : 'rgba(22, 22, 20, 0.16)';
  const topicCircleStroke = isDark ? '#F4F1EA' : '#161614';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="postcard-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="postcard-greeting"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.16 : 0.24, ease: [0.23, 1, 0.32, 1] }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className={`fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto overscroll-contain px-4 py-8 sm:items-center sm:px-6 sm:py-10 ${
            isDark ? 'bg-[#060608]/80' : 'bg-[#09090B]/74'
          }`}
        >
          <motion.div
            key="postcard-shell"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 14 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.18 } }
            }
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[920px]"
          >
            {/* Top Bar Outside Postcard */}
            <div className="mb-3 flex items-center justify-between text-[#F4F4F5]">
              <button
                ref={backBtnRef}
                type="button"
                onClick={onClose}
                className="pressable inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border-0 bg-white/10 px-4 text-xs font-medium text-[#F4F4F5] hover:bg-white/20"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                <span>Back to portfolio</span>
              </button>

              <span className="font-mono text-[11px] tracking-[0.08em] text-[#F4F4F5]/65 uppercase">
                Studio Postcard · Esc
              </span>
            </div>

            {/* Theme-Aware Physical Cardstock Horizontal Postcard */}
            <form
              data-cursor="quill"
              data-postcard-theme={theme}
              onSubmit={handleDispatch}
              noValidate
              className={`relative overflow-hidden rounded-[4px] transition-colors duration-200 ${
                isDark
                  ? 'border border-white/[0.08] bg-[#131315] text-[#F4F1EA] shadow-[0_38px_98px_rgba(0,0,0,0.82),0_2px_12px_rgba(0,0,0,0.5)]'
                  : 'bg-[#F4F1EA] text-[#161614] shadow-[0_32px_90px_rgba(0,0,0,0.52),0_2px_10px_rgba(0,0,0,0.22)]'
              }`}
            >
              {/* Hidden Web3Forms Spam Honeypot */}
              <input
                type="checkbox"
                name="botcheck"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
                tabIndex={-1}
                aria-hidden="true"
                className="hidden"
              />

              {/* Tactile Paper-Grain SVG Texture Overlay */}
              <svg
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 h-full w-full ${
                  isDark ? 'opacity-[0.07]' : 'opacity-[0.045]'
                }`}
              >
                <filter id="postcard-paper-grain">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.88"
                    numOctaves="3"
                    stitchTiles="stitch"
                  />
                </filter>
                <rect width="100%" height="100%" filter="url(#postcard-paper-grain)" />
              </svg>

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1.18fr_1fr]">
                {/* LEFT HALF — Conversational Note */}
                <div
                  className={`border-b p-6 sm:p-9 md:border-r md:border-b-0 ${
                    isDark ? 'border-[#F4F1EA]/14' : 'border-[#161614]/15'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2
                      id="postcard-greeting"
                      className={`font-display m-0 text-[1.85rem] font-semibold tracking-[-0.035em] ${
                        isDark ? 'text-[#F4F1EA]' : 'text-[#161614]'
                      }`}
                    >
                      Hey Yusuf,
                    </h2>
                    <span
                      className={`font-mono text-[11px] tracking-[0.08em] uppercase ${
                        isDark ? 'text-[#8E8E93]' : 'text-[#161614]/55'
                      }`}
                    >
                      {todayFormatted}
                    </span>
                  </div>

                  {/* Topic Selector — Borderless Hand-Circled Ink Pills */}
                  <div className="mt-5">
                    <span
                      className={`font-mono block text-[10px] tracking-[0.09em] uppercase ${
                        isDark ? 'text-[#8E8E93]' : 'text-[#161614]/55'
                      }`}
                    >
                      Writing about
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Conversation topic"
                      className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2"
                    >
                      {TOPICS.map((item) => {
                        const active = topic === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              playTick();
                              setTopic(item);
                              if (dispatched) setDispatched(false);
                            }}
                            className={`relative cursor-pointer border-0 bg-transparent px-2.5 py-1 text-[13.5px] font-medium transition-colors ${
                              active
                                ? isDark
                                  ? 'text-[#F4F1EA]'
                                  : 'text-[#161614]'
                                : isDark
                                  ? 'text-[#8E8E93] hover:text-[#F4F1EA]'
                                  : 'text-[#161614]/55 hover:text-[#161614]'
                            }`}
                          >
                            <span>{item}</span>
                            {active && (
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 120 38"
                                preserveAspectRatio="none"
                                className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]"
                              >
                                <motion.path
                                  d="M 8 19 C 8 6, 112 5, 113 19 C 114 33, 12 34, 6 20 C 4 14, 18 9, 28 8"
                                  fill="none"
                                  stroke={topicCircleStroke}
                                  strokeWidth="1.45"
                                  strokeLinecap="round"
                                  initial={{ pathLength: reducedMotion ? 1 : 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                                />
                              </svg>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Inline Natural Typewriter Inputs */}
                  <div className="mt-6 space-y-4">
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <label
                          htmlFor="postcard-name"
                          className={`text-[15px] font-medium ${
                            isDark ? 'text-[#F4F1EA]/82' : 'text-[#161614]/80'
                          }`}
                        >
                          I&apos;m
                        </label>
                        <input
                          id="postcard-name"
                          type="text"
                          autoComplete="name"
                          value={senderName}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'postcard-name-err' : undefined}
                          onChange={(e) => {
                            setSenderName(e.target.value);
                            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                            if (fallbackError) setFallbackError(null);
                            if (dispatched) setDispatched(false);
                          }}
                          placeholder="your name"
                          className={`min-w-[180px] flex-1 border-0 border-b bg-transparent py-1 text-base focus:outline-none ${
                            isDark
                              ? 'border-[#F4F1EA]/18 text-[#F4F1EA] placeholder:text-[#8E8E93]/65 focus:border-[#F4F1EA]'
                              : 'border-[#161614]/25 text-[#161614] placeholder:text-[#161614]/35 focus:border-[#161614]'
                          }`}
                        />
                      </div>
                      {errors.name && (
                        <p
                          id="postcard-name-err"
                          className={`mt-1.5 mb-0 text-xs font-medium ${
                            isDark ? 'text-[#F87171]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <label
                          htmlFor="postcard-email"
                          className={`text-[15px] font-medium ${
                            isDark ? 'text-[#F4F1EA]/82' : 'text-[#161614]/80'
                          }`}
                        >
                          Reach me at
                        </label>
                        <input
                          id="postcard-email"
                          type="email"
                          autoComplete="email"
                          value={senderEmail}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'postcard-email-err' : undefined}
                          onChange={(e) => {
                            setSenderEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                            if (dispatched) setDispatched(false);
                          }}
                          placeholder="your@email.com"
                          className={`min-w-[200px] flex-1 border-0 border-b bg-transparent py-1 text-base focus:outline-none ${
                            isDark
                              ? 'border-[#F4F1EA]/18 text-[#F4F1EA] placeholder:text-[#8E8E93]/65 focus:border-[#F4F1EA]'
                              : 'border-[#161614]/25 text-[#161614] placeholder:text-[#161614]/35 focus:border-[#161614]'
                          }`}
                        />
                      </div>
                      {errors.email && (
                        <p
                          id="postcard-email-err"
                          className={`mt-1.5 mb-0 text-xs font-medium ${
                            isDark ? 'text-[#F87171]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* Ruled Archival Paper Message Field */}
                    <div className="pt-2">
                      <label
                        htmlFor="postcard-message"
                        className={`font-mono mb-1.5 block text-[10px] tracking-[0.09em] uppercase ${
                          isDark ? 'text-[#8E8E93]' : 'text-[#161614]/55'
                        }`}
                      >
                        What are we working on?
                      </label>
                      <textarea
                        id="postcard-message"
                        rows={4}
                        value={message}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? 'postcard-msg-err' : undefined}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                          if (dispatched) setDispatched(false);
                        }}
                        placeholder="Share the project, timeline, or say hello..."
                        style={{
                          lineHeight: '28px',
                          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, ${ruleLineColor} 27px, ${ruleLineColor} 28px)`,
                          backgroundAttachment: 'local',
                        }}
                        className={`w-full resize-none border-0 bg-transparent p-0 text-base focus:outline-none ${
                          isDark
                            ? 'text-[#F4F1EA] placeholder:text-[#8E8E93]/65'
                            : 'text-[#161614] placeholder:text-[#161614]/35'
                        }`}
                      />
                      {errors.message && (
                        <p
                          id="postcard-msg-err"
                          className={`mt-1.5 mb-0 text-xs font-medium ${
                            isDark ? 'text-[#F87171]' : 'text-[#B91C1C]'
                          }`}
                        >
                          {errors.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* RIGHT HALF — Stamp, Postmark, Direct Address & Drawable Signature Pad */}
                <div className="relative flex flex-col justify-between p-6 sm:p-9">
                  {/* Rubber-Stamp "DISPATCHED" Slam Badge */}
                  <AnimatePresence>
                    {dispatched && (
                      <motion.div
                        key="dispatched-stamp"
                        aria-hidden="true"
                        initial={
                          reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 1.9, rotate: -18 }
                        }
                        animate={{ opacity: 0.94, scale: 1, rotate: -9 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className={`pointer-events-none absolute top-11 left-6 z-20 rounded-[3px] border-[2.5px] px-3.5 py-1.5 text-center sm:top-16 sm:left-9 ${
                          isDark
                            ? 'border-[#EF4444] bg-[#131315]/88 text-[#EF4444]'
                            : 'border-[#B91C1C] bg-[#F4F1EA]/85 text-[#B91C1C]'
                        }`}
                      >
                        <span className="block font-mono text-[12.5px] font-bold tracking-[0.22em] uppercase">
                          DISPATCHED
                        </span>
                        <span className="block font-mono text-[8.5px] tracking-[0.14em] uppercase">
                          {todayFormatted} · MY
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <LivePostageStamp isDark={isDark} reducedMotion={reducedMotion} />

                    {/* Studio Recipient Address Block */}
                    <div
                      className={`mt-6 space-y-3 border-t pt-5 ${
                        isDark ? 'border-[#F4F1EA]/14' : 'border-[#161614]/15'
                      }`}
                    >
                      <div>
                        <span
                          className={`font-mono block text-[10px] tracking-[0.09em] uppercase ${
                            isDark ? 'text-[#8E8E93]' : 'text-[#161614]/50'
                          }`}
                        >
                          Deliver to
                        </span>
                        <span
                          className={`font-display mt-0.5 block text-lg font-semibold ${
                            isDark ? 'text-[#F4F1EA]' : 'text-[#161614]'
                          }`}
                        >
                          {IDENTITY.displayName}
                        </span>
                        <span
                          className={`block text-xs ${
                            isDark ? 'text-[#8E8E93]' : 'text-[#161614]/70'
                          }`}
                        >
                          {IDENTITY.location}
                        </span>
                      </div>

                      <div className="space-y-1.5 pt-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={copyDirectEmail}
                            className={`inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-mono text-[11.5px] font-medium hover:underline ${
                              isDark ? 'text-[#F4F1EA]' : 'text-[#161614]'
                            }`}
                          >
                            <span>{IDENTITY.email}</span>
                            {directEmailCopied ? (
                              <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                            ) : (
                              <Copy className="h-3 w-3 opacity-60" strokeWidth={1.6} />
                            )}
                          </button>
                          {directEmailCopied && (
                            <span
                              className={`font-mono text-[10px] ${
                                isDark ? 'text-[#8E8E93]' : 'text-[#161614]/65'
                              }`}
                            >
                              Copied
                            </span>
                          )}
                        </div>

                        <div
                          className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${
                            isDark ? 'text-[#8E8E93]' : 'text-[#161614]/75'
                          }`}
                        >
                          <a
                            href={`tel:${IDENTITY.phone.replace(/-/g, '')}`}
                            className={`no-underline hover:underline ${
                              isDark
                                ? 'text-[#F4F1EA]/80 hover:text-[#F4F1EA]'
                                : 'text-[#161614]/80 hover:text-[#161614]'
                            }`}
                          >
                            {IDENTITY.phone}
                          </a>
                          <span aria-hidden="true" className="opacity-35">
                            ·
                          </span>
                          <a
                            href={IDENTITY.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-0.5 no-underline hover:underline ${
                              isDark
                                ? 'text-[#F4F1EA]/80 hover:text-[#F4F1EA]'
                                : 'text-[#161614]/80 hover:text-[#161614]'
                            }`}
                          >
                            <span>GitHub</span>
                            <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                          </a>
                          <span aria-hidden="true" className="opacity-35">
                            ·
                          </span>
                          <a
                            href={IDENTITY.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-0.5 no-underline hover:underline ${
                              isDark
                                ? 'text-[#F4F1EA]/80 hover:text-[#F4F1EA]'
                                : 'text-[#161614]/80 hover:text-[#161614]'
                            }`}
                          >
                            <span>LinkedIn</span>
                            <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Signature Pad + Web3Forms Send Postcard Action */}
                  <div className="mt-4">
                    <SignaturePad
                      key={signatureResetKey}
                      isDark={isDark}
                      onSignChange={setSigned}
                    />

                    <div className="mt-5 space-y-3">
                      {!dispatched ? (
                        <>
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="submit"
                              disabled={sending}
                              className={`pressable inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border-0 px-6 text-sm font-medium hover:opacity-90 disabled:cursor-wait disabled:opacity-70 ${
                                isDark
                                  ? 'bg-[#F4F1EA] text-[#0A0A0A]'
                                  : 'bg-[#161614] text-[#F4F1EA]'
                              }`}
                            >
                              <span>{sending ? 'Sending...' : 'Send Postcard'}</span>
                              {sending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} aria-hidden="true" />
                              ) : (
                                <Send className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                              )}
                            </button>

                            {fallbackError && (
                              <a
                                href={buildMailtoHref()}
                                className={`pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-medium no-underline hover:opacity-90 ${
                                  isDark
                                    ? 'bg-white/12 text-[#F4F1EA]'
                                    : 'bg-[#161614]/10 text-[#161614]'
                                }`}
                              >
                                <span>Open pre-filled email</span>
                                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                              </a>
                            )}
                          </div>

                          {fallbackError && (
                            <p
                              role="status"
                              className={`m-0 text-xs leading-[1.55] ${
                                isDark ? 'text-[#F87171]' : 'text-[#B91C1C]'
                              }`}
                            >
                              {fallbackError}
                            </p>
                          )}
                        </>
                      ) : (
                        <div role="status" className="space-y-2.5">
                          <p
                            className={`m-0 text-sm font-medium ${
                              isDark ? 'text-[#F4F1EA]' : 'text-[#161614]'
                            }`}
                          >
                            Sent straight to Yusuf&apos;s inbox.
                          </p>
                          <button
                            type="button"
                            onClick={resetPostcard}
                            className={`cursor-pointer border-0 bg-transparent p-0 text-xs font-medium underline underline-offset-4 ${
                              isDark
                                ? 'text-[#F4F1EA]/80 hover:text-[#F4F1EA]'
                                : 'text-[#161614]/75 hover:text-[#161614]'
                            }`}
                          >
                            Send another note
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
