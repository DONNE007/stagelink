import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Loader2, X, CheckCircle2, AlertCircle, Inbox } from 'lucide-react'
import { cx, initials, colorFor, scoreTone } from '../lib/utils'

export function Button({ variant = 'primary', size = 'md', className, loading, icon: Icon, children, ...p }) {
  const v = {
    primary: 'bg-brand text-white hover:bg-brand-700',
    outline: 'bg-white text-ink border border-line hover:bg-slate-50',
    ghost: 'text-ink-600 hover:bg-slate-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    'danger-outline': 'bg-white text-red-600 border border-red-200 hover:bg-red-50',
    sun: 'bg-sun text-ink hover:brightness-95',
    white: 'bg-white text-brand hover:bg-brand-50',
  }[variant]
  const s = { sm: 'h-9 px-3 text-[13px]', md: 'h-11 px-4 text-sm', lg: 'h-12 px-5 text-[15px]' }[size]
  return (
    <button className={cx('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap', v, s, className)} disabled={loading || p.disabled} {...p}>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : Icon ? <Icon className="w-4 h-4" /> : null}
      {children}
    </button>
  )
}

export function Field({ label, hint, error, children, className }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="label">{label}</span>}
      {children}
      {hint && !error && <span className="block text-xs text-ink-500 mt-1">{hint}</span>}
      {error && <span className="block text-xs text-red-600 mt-1">{error}</span>}
    </label>
  )
}
export const Input = ({ className, icon: Icon, ...p }) =>
  Icon ? (
    <div className="relative">
      <Icon className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
      <input className={cx('input pl-10', className)} {...p} />
    </div>
  ) : <input className={cx('input', className)} {...p} />
export const Textarea = ({ className, ...p }) => <textarea className={cx('input h-auto py-3 min-h-[110px] resize-y', className)} {...p} />
export const Select = ({ className, options = [], placeholder, ...p }) => (
  <select className={cx('input pr-8', className)} {...p}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
  </select>
)

export const Card = ({ className, children, ...p }) => <div className={cx('card', className)} {...p}>{children}</div>
export const CardHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between gap-3 mb-4">
    <div>
      <h3 className="text-[17px] font-bold text-ink">{title}</h3>
      {subtitle && <p className="text-[13px] text-ink-500 mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
)

const TONES = {
  green: 'bg-emerald-50 text-emerald-700', red: 'bg-red-50 text-red-600', amber: 'bg-amber-50 text-amber-700',
  blue: 'bg-blue-50 text-blue-700', violet: 'bg-violet-50 text-violet-700', gray: 'bg-slate-100 text-ink-600', brand: 'bg-brand-50 text-brand',
}
export const Badge = ({ tone = 'gray', className, children }) => (
  <span className={cx('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold whitespace-nowrap', TONES[tone], className)}>{children}</span>
)
export const StatusBadge = ({ map, value }) => { const s = map[value] || { label: value, tone: 'gray' }; return <Badge tone={s.tone}>{s.label}</Badge> }

export const Avatar = ({ name, size = 38, className, square }) => (
  <div className={cx('shrink-0 inline-flex items-center justify-center text-white font-bold', square ? 'rounded-xl' : 'rounded-full', className)}
    style={{ width: size, height: size, background: colorFor(name), fontSize: size * 0.38 }}>{initials(name)}</div>
)
export const Logo = ({ name, size = 44 }) => (
  <div className="shrink-0 inline-flex items-center justify-center rounded-xl font-bold" style={{ width: size, height: size, background: colorFor(name) + '1A', color: colorFor(name), fontSize: size * 0.34 }}>{initials(name)}</div>
)

export function Stat({ icon: Icon, label, value, tone = '#0B6E5B', badge }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: tone + '18', color: tone }}><Icon className="w-5 h-5" /></div>
          <div className="text-[28px] font-display font-bold text-ink leading-none">{value}</div>
        </div>
        {badge && <Badge tone="green">{badge}</Badge>}
      </div>
      <div className="text-sm text-ink-500 mt-3">{label}</div>
    </Card>
  )
}

export function ScoreRing({ value = 0, size = 46, stroke = 4 }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, col = scoreTone(value)
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#EEF2F6" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={col} strokeWidth={stroke} fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} strokeLinecap="round" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-bold" style={{ color: col, fontSize: size * 0.26 }}>{value}%</span>
    </div>
  )
}

export function Progress({ value, color = '#0B6E5B' }) {
  return <div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} /></div>
}

export function Modal({ open, onClose, title, icon: Icon, tone = 'brand', children, footer, width = 480 }) {
  useEffect(() => {
    if (!open) return
    const h = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50" onMouseDown={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full p-7 max-h-[90vh] overflow-y-auto" style={{ maxWidth: width }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-4 mb-4">
          {Icon && <div className={cx('w-12 h-12 rounded-xl flex items-center justify-center', tone === 'red' ? 'bg-red-50 text-red-600' : 'bg-brand-50 text-brand')}><Icon className="w-5 h-5" /></div>}
          <h3 className="text-xl font-bold flex-1">{title}</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-ink"><X className="w-5 h-5" /></button>
        </div>
        {children}
        {footer && <div className="flex justify-end gap-3 mt-6">{footer}</div>}
      </div>
    </div>
  )
}

export function Confirm({ open, onClose, onConfirm, title, text, confirmLabel = 'Confirmer', danger, icon, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} icon={icon} tone={danger ? 'red' : 'brand'}
      footer={<><Button variant="outline" onClick={onClose}>Annuler</Button><Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button></>}>
      <p className="text-[15px] text-ink-600 leading-relaxed">{text}</p>
    </Modal>
  )
}

export const Spinner = ({ className }) => <div className={cx('flex items-center justify-center py-16 text-brand', className)}><Loader2 className="w-7 h-7 animate-spin" /></div>

export const Empty = ({ icon: Icon = Inbox, title, text, action }) => (
  <div className="flex flex-col items-center text-center py-14 px-6">
    <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand flex items-center justify-center mb-4"><Icon className="w-6 h-6" /></div>
    <div className="font-display font-bold text-lg">{title}</div>
    {text && <p className="text-sm text-ink-500 mt-1 max-w-sm">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl">
      {tabs.map((t) => (
        <button key={t.value} onClick={() => onChange(t.value)}
          className={cx('px-3.5 h-9 rounded-lg text-[13px] font-semibold transition', value === t.value ? 'bg-white text-ink shadow-card' : 'text-ink-500 hover:text-ink')}>
          {t.label}{t.count !== undefined && ` (${t.count})`}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className={cx('w-11 h-6 rounded-full relative transition', checked ? 'bg-brand' : 'bg-slate-300')}>
      <span className={cx('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  )
}

export function Chip({ children, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-[12.5px] text-ink-600 font-medium">
      {children}
      {onRemove && <button type="button" onClick={onRemove} className="text-ink-400 hover:text-red-600"><X className="w-3.5 h-3.5" /></button>}
    </span>
  )
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null
  return (
    <div className="flex gap-1.5">
      <button disabled={page === 1} onClick={() => onChange(page - 1)} className="w-9 h-9 rounded-lg border border-line bg-white disabled:opacity-40">‹</button>
      {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2).map((n) => (
        <button key={n} onClick={() => onChange(n)} className={cx('w-9 h-9 rounded-lg text-sm font-semibold', n === page ? 'bg-brand text-white' : 'border border-line bg-white')}>{n}</button>
      ))}
      <button disabled={page === pages} onClick={() => onChange(page + 1)} className="w-9 h-9 rounded-lg border border-line bg-white disabled:opacity-40">›</button>
    </div>
  )
}

// ---------- Notifications à l'écran ----------
const ToastCtx = createContext(() => {})
export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((text, type = 'success') => {
    const id = Math.random()
    setItems((x) => [...x, { id, text, type }])
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4000)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
        {items.map((t) => (
          <div key={t.id} className="flex items-center gap-3 bg-white border border-line shadow-xl rounded-xl px-4 py-3 min-w-[280px] max-w-sm">
            {t.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-600 shrink-0" /> : <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
            <span className="text-sm font-medium">{t.text}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

export const PageHeader = ({ title, subtitle, actions, back }) => (
  <div className="flex flex-wrap items-start justify-between gap-4 mb-7">
    <div>
      <h1 className="text-[28px] md:text-[30px] font-bold text-ink leading-tight">{title}</h1>
      {subtitle && <p className="text-[15px] text-ink-500 mt-1">{subtitle}</p>}
      {back}
    </div>
    {actions && <div className="flex items-center gap-3">{actions}</div>}
  </div>
)

export function BarChart({ data, height = 190, highlightLast = true }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div className="flex items-end gap-3 px-2" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
          <span className="text-xs font-bold text-ink mb-1">{d.value}</span>
          <div className="w-full max-w-[48px] rounded-t-md" style={{ height: `${(d.value / max) * (height - 44)}px`, minHeight: 4, background: highlightLast && i === data.length - 1 ? '#0B6E5B' : '#B9DDD3' }} />
          <span className="text-xs text-ink-500 mt-2">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export function LineChart({ data, height = 200 }) {
  const w = 600, h = height, pad = 24
  const max = Math.max(1, ...data.map((d) => d.value)), min = Math.min(0, ...data.map((d) => d.value))
  const pts = data.map((d, i) => [pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1), h - pad - ((d.value - min) / (max - min || 1)) * (h - pad * 2)])
  const line = pts.map((p) => p.join(',')).join(' ')
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
        {[0, 1, 2, 3].map((i) => <line key={i} x1={pad} x2={w - pad} y1={pad + (i * (h - pad * 2)) / 3} y2={pad + (i * (h - pad * 2)) / 3} stroke="#EEF2F6" />)}
        <polygon points={`${pad},${h - pad} ${line} ${w - pad},${h - pad}`} fill="#0B6E5B" opacity=".08" />
        <polyline points={line} fill="none" stroke="#0B6E5B" strokeWidth="2.5" />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="#fff" stroke="#0B6E5B" strokeWidth="2" />)}
      </svg>
      <div className="flex justify-between px-4 text-xs text-ink-500">{data.map((d, i) => <span key={i}>{d.label}</span>)}</div>
    </div>
  )
}

export function Donut({ data, size = 150 }) {
  const total = data.reduce((a, d) => a + d.value, 0) || 1
  let acc = 0
  const r = 52, c = 2 * Math.PI * r
  return (
    <div className="flex items-center gap-6 flex-wrap">
      <svg width={size} height={size} viewBox="0 0 140 140" className="-rotate-90 shrink-0">
        {data.map((d, i) => {
          const len = (d.value / total) * c
          const el = <circle key={i} cx="70" cy="70" r={r} fill="none" stroke={d.color} strokeWidth="18" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} />
          acc += len
          return el
        })}
      </svg>
      <div className="space-y-2 flex-1 min-w-[160px]">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-[13px]">
            <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: d.color }} />
            <span className="text-ink-600 flex-1">{d.label}</span>
            <span className="font-bold">{Math.round((d.value / total) * 100)} %</span>
          </div>
        ))}
      </div>
    </div>
  )
}
