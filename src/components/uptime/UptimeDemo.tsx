import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  AlertTriangle, ArrowLeft, Bell, Camera, Check, ChevronRight, ClipboardList, CloudOff, HardDrive,
  LayoutGrid, MapPin, MessageCircle, MessageSquare, CalendarDays, RefreshCw, RotateCcw, Search,
  Settings as SettingsIcon, User, Users, Wifi, WifiOff, Wrench, Zap,
} from 'lucide-react';

/*
 * A working slice of the UpTime screens (dashboard, equipment registry, task, settings),
 * rebuilt from the Figma designs with sample data. The point it proves is the product's
 * core idea: work never waits for signal. Turn the signal off, keep working, and every
 * change waits on the device until the signal comes back.
 *
 * The demo is always drawn in UpTime's own light brand (indigo, orange, Roboto),
 * like a product screenshot, whatever theme the portfolio is in.
 */

export type DemoScreen = 'dashboard' | 'equipment' | 'task' | 'settings';
export type DemoRole = 'manager' | 'technician';
export type DemoGo = { screen?: DemoScreen; role?: DemoRole; offline?: boolean };
export type DemoHandle = { go: (cmd: DemoGo) => void };
export type TourState = { wentOffline: boolean; workedOffline: boolean; synced: boolean };

const INDIGO = '#4F46E5';
const ORANGE = '#FF6900';

type Level = 'critical' | 'high' | 'medium';
type Issue = { id: string; title: string; owner: string; place: string; due: string; level: Level; resolved: boolean; notify?: string };
type Step = { id: string; label: string; done: boolean };
type Change = { id: number; label: string; at: string; synced: boolean };
type Toast = { id: number; text: string; tone: 'ok' | 'offline' | 'info' };
type IntegrationKey = 'whatsapp' | 'sms' | 'calendar' | 'backup';

const START_ISSUES: Issue[] = [
  { id: 'i1', title: 'Pump Station Alpha overdue maintenance', owner: 'Jonas Wass', place: 'Sector 3, North', due: 'Due in 6 days', level: 'critical', resolved: false, notify: 'Jonas Wass' },
  { id: 'i2', title: 'Hydraulic Power Unit pressure alert', owner: 'Mike Chen', place: 'Field Station Alpha', due: 'Due today', level: 'high', resolved: false, notify: 'Mike Chen' },
  { id: 'i3', title: 'Staff shortage: weekend coverage', owner: 'Team lead needed', place: 'All sites', due: 'Due in 2 days', level: 'high', resolved: false },
  { id: 'i4', title: 'Maintenance budget 90% used', owner: 'Finance review', place: 'Budget planning', due: 'Due in 2 days', level: 'medium', resolved: false },
];

const START_STEPS: Step[] = [
  { id: 's1', label: 'Drain the old engine oil', done: true },
  { id: 's2', label: 'Replace the oil filter', done: true },
  { id: 's3', label: 'Replace the air filter', done: true },
  { id: 's4', label: 'Check all fluid levels', done: false },
  { id: 's5', label: 'Run basic system checks', done: false },
];

const EQUIPMENT = [
  { id: 'e1', name: 'Gas Compressor Unit #1', type: 'Natural gas compressor', place: 'Field Station Alpha', status: 'maintenance', condition: 64, task: true },
  { id: 'e2', name: 'Hydraulic Power Unit', type: 'Hydraulic pump system', place: 'Field Station Alpha', status: 'alert', condition: 72, task: false },
  { id: 'e3', name: 'Pump Station Alpha', type: 'Transfer pump', place: 'Sector 3, North', status: 'overdue', condition: 48, task: false },
  { id: 'e4', name: 'Diesel Generator G-2', type: 'Backup power', place: 'Sector 1', status: 'operational', condition: 88, task: false },
  { id: 'e5', name: 'Water Injection Pump', type: 'Injection pump', place: 'Sector 2', status: 'operational', condition: 91, task: false },
  { id: 'e6', name: 'Air Compressor AC-3', type: 'Instrument air', place: 'Sector 2', status: 'operational', condition: 95, task: false },
] as const;
type EquipStatus = typeof EQUIPMENT[number]['status'];

const STATUS: Record<EquipStatus, { label: string; color: string; bg: string }> = {
  operational: { label: 'Operational', color: '#15803D', bg: '#DCFCE7' },
  maintenance: { label: 'Under maintenance', color: '#4338CA', bg: '#E0E7FF' },
  overdue: { label: 'Overdue', color: '#B91C1C', bg: '#FEE2E2' },
  alert: { label: 'Alert', color: '#B45309', bg: '#FEF3C7' },
};

const LEVEL: Record<Level, { label: string; color: string; bg: string }> = {
  critical: { label: 'Critical', color: '#B91C1C', bg: '#FEE2E2' },
  high: { label: 'High', color: '#B45309', bg: '#FFEDD5' },
  medium: { label: 'Medium', color: '#854D0E', bg: '#FEF9C3' },
};

const INTEGRATIONS: { key: IntegrationKey; name: string; text: string; Icon: typeof MessageCircle }[] = [
  { key: 'whatsapp', name: 'WhatsApp Business', text: 'Send maintenance reminders and updates on WhatsApp', Icon: MessageCircle },
  { key: 'sms', name: 'SMS gateway', text: 'Text critical alerts and reminders, no data needed', Icon: MessageSquare },
  { key: 'calendar', name: 'Calendar sync', text: 'Put maintenance schedules on outside calendars', Icon: CalendarDays },
  { key: 'backup', name: 'Backup storage', text: 'Back data up to cloud storage automatically', Icon: HardDrive },
];

const NAV: { key: DemoScreen; label: string; Icon: typeof LayoutGrid }[] = [
  { key: 'dashboard', label: 'Dashboard', Icon: LayoutGrid },
  { key: 'equipment', label: 'Equipment', Icon: Wrench },
  { key: 'task', label: 'Tasks', Icon: ClipboardList },
  { key: 'settings', label: 'Settings', Icon: SettingsIcon },
];

// Shown in the sidebar so the app reads as the full product, but not part of this demo.
const OTHER_NAV = ['Employee register', 'Inventory', 'Reports', 'Requisitions', 'Vendor register', 'Work orders'];

const clock = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** Load Roboto (UpTime's typeface) once, only on this page. */
const useRoboto = () => {
  useEffect(() => {
    const id = 'uptime-roboto';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap';
    document.head.appendChild(link);
  }, []);
};

const Chip = ({ label, color, bg }: { label: string; color: string; bg: string }) => (
  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap" style={{ color, background: bg }}>{label}</span>
);

const Pending = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 whitespace-nowrap">
    <CloudOff className="h-3 w-3" aria-hidden="true" /> On device
  </span>
);

const Logo = () => (
  <span className="inline-flex flex-col leading-none" aria-label="UpTime">
    <span className="text-[19px] font-bold tracking-tight text-slate-900" aria-hidden="true">Up<span style={{ color: INDIGO }}>Time</span></span>
    <svg viewBox="0 0 60 8" className="-mt-0.5 ml-2 h-2 w-9" aria-hidden="true"><path d="M2 2 Q30 10 58 2" fill="none" stroke={ORANGE} strokeWidth="2.5" strokeLinecap="round" /></svg>
  </span>
);

const UptimeDemo = forwardRef<DemoHandle, { onTour?: (t: TourState) => void }>(({ onTour }, ref) => {
  useRoboto();
  const reduce = useReducedMotion();
  const [screen, setScreen] = useState<DemoScreen>('dashboard');
  const [role, setRole] = useState<DemoRole>('manager');
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [issues, setIssues] = useState<Issue[]>(START_ISSUES);
  const [steps, setSteps] = useState<Step[]>(START_STEPS);
  const [taskDone, setTaskDone] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [tab, setTab] = useState<'checklist' | 'photos' | 'history'>('checklist');
  const [filter, setFilter] = useState<EquipStatus | 'all'>('all');
  const [links, setLinks] = useState<Record<IntegrationKey, boolean>>({ whatsapp: true, sms: true, calendar: false, backup: true });
  const [changes, setChanges] = useState<Change[]>([]);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [tour, setTour] = useState<TourState>({ wentOffline: false, workedOffline: false, synced: false });
  const nextId = useRef(1);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { onTour?.(tour); }, [tour, onTour]);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [screen]);

  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = nextId.current++;
    setToasts(t => [...t.slice(-2), { id, text, tone }]);
    timers.current.push(window.setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3600));
  }, []);

  /** Every change goes through here: synced now when online, kept on the device when not. */
  const record = (label: string, key: string, notify?: string) => {
    const id = nextId.current++;
    setChanges(c => [{ id, label, at: clock(), synced: online && !syncing }, ...c]);
    if (!online || syncing) {
      setPendingIds(p => new Set(p).add(key));
      setTour(t => (t.wentOffline ? { ...t, workedOffline: true } : t));
      toast('Saved on this device. It will sync when the signal is back.', 'offline');
      return;
    }
    if (notify && links.whatsapp) toast(`Saved. WhatsApp update sent to ${notify}.`);
    else if (notify && links.sms) toast(`Saved. SMS sent to ${notify}.`);
    else toast('Saved and synced.');
  };

  const pendingCount = changes.filter(c => !c.synced).length;

  const goOnline = () => {
    setOnline(true);
    if (pendingCount === 0) { toast('Back online. Nothing was waiting to sync.', 'info'); return; }
    setSyncing(true);
    const n = pendingCount;
    timers.current.push(window.setTimeout(() => {
      setChanges(c => c.map(x => ({ ...x, synced: true })));
      setPendingIds(new Set());
      setSyncing(false);
      setTour(t => (t.workedOffline ? { ...t, synced: true } : t));
      const channel = links.whatsapp ? 'WhatsApp' : links.sms ? 'SMS' : null;
      toast(`${n} ${n === 1 ? 'change' : 'changes'} synced.${channel ? ` Updates sent on ${channel}.` : ''}`);
    }, reduce ? 300 : 1600));
  };

  const goOffline = () => {
    setOnline(false);
    setTour(t => ({ ...t, wentOffline: true }));
    toast('Signal lost. Keep working: changes stay on this device.', 'offline');
  };

  const toggleSignal = () => (online ? goOffline() : goOnline());

  useImperativeHandle(ref, () => ({
    go: ({ screen: s, role: r, offline }) => {
      if (r) setRole(r);
      if (s) setScreen(s);
      if (s === 'task') setTab('checklist');
      if (offline === true && online) goOffline();
      if (offline === false && !online) goOnline();
    },
  }));

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setScreen('dashboard'); setRole('manager'); setOnline(true); setSyncing(false);
    setIssues(START_ISSUES); setSteps(START_STEPS); setTaskDone(false); setPhotos([]); setTab('checklist');
    setFilter('all'); setLinks({ whatsapp: true, sms: true, calendar: false, backup: true });
    setChanges([]); setPendingIds(new Set()); setToasts([]);
    setTour({ wentOffline: false, workedOffline: false, synced: false });
  };

  // ---------- actions ----------
  const resolveIssue = (i: Issue) => {
    setIssues(list => list.map(x => (x.id === i.id ? { ...x, resolved: true } : x)));
    record(`Resolved: ${i.title}`, i.id, i.notify);
  };
  const toggleStep = (s: Step) => {
    if (taskDone) return;
    setSteps(list => list.map(x => (x.id === s.id ? { ...x, done: !x.done } : x)));
    record(`${s.done ? 'Unticked' : 'Ticked'}: ${s.label}`, s.id);
  };
  const addPhoto = () => {
    const at = clock();
    setPhotos(p => [...p, at]);
    record('Added a photo of the finished work', `photo-${photos.length}`);
  };
  const completeTask = () => {
    setTaskDone(true);
    record('Completed: Oil change and filter replacement', 'task', 'the team manager');
  };
  const toggleLink = (k: IntegrationKey) => {
    const on = !links[k];
    setLinks(l => ({ ...l, [k]: on }));
    const name = INTEGRATIONS.find(x => x.key === k)?.name ?? k;
    record(`${on ? 'Connected' : 'Disconnected'} ${name}`, `link-${k}`);
  };

  const open = issues.filter(i => !i.resolved).length;
  const doneSteps = steps.filter(s => s.done).length;
  const progress = taskDone ? 100 : Math.round((doneSteps / steps.length) * 100);
  const shown = filter === 'all' ? EQUIPMENT : EQUIPMENT.filter(e => e.status === filter);
  const countOf = (s: EquipStatus) => EQUIPMENT.filter(e => e.status === s).length;

  const btn = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-1';
  const card = 'rounded-xl border border-slate-200 bg-white';

  // ---------- screens ----------
  const Dashboard = (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-[22px] font-bold text-slate-900 leading-tight">{role === 'manager' ? 'Team dashboard' : 'Good morning, Mike'}</h3>
          <p className="text-sm text-slate-500">{role === 'manager' ? 'Team performance, assignments and critical issues' : 'Your jobs for today, even with no signal'}</p>
        </div>
        <div role="group" aria-label="View the dashboard as" className="inline-flex rounded-lg bg-[#F9E9E9] p-1 text-[13px]">
          {(['manager', 'technician'] as DemoRole[]).map(r => (
            <button
              key={r}
              type="button"
              aria-pressed={role === r}
              onClick={() => setRole(r)}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${btn} ${role === r ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              {r === 'manager' ? 'Team manager' : 'Technician'}
            </button>
          ))}
        </div>
      </div>

      {role === 'manager' ? (
        <>
          <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className={`${card} p-3.5`}>
              <div className="flex items-start justify-between"><span className="text-[13px] font-medium text-slate-700">Team members</span><span className="text-2xl font-bold" style={{ color: '#65A30D' }}>20</span></div>
              <p className="mt-2 text-xs text-slate-500">18 active, 2 on leave</p>
              <Users className="mt-2 h-4 w-4 ml-auto" style={{ color: INDIGO }} aria-hidden="true" />
            </div>
            <div className={`${card} p-3.5`}>
              <div className="flex items-start justify-between"><span className="text-[13px] font-medium text-slate-700">Efficiency</span><span className="text-2xl font-bold" style={{ color: ORANGE }}>67%</span></div>
              <div className="mt-3 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: '67%', background: ORANGE }} /></div>
              <Zap className="mt-2.5 h-4 w-4 ml-auto text-amber-500" aria-hidden="true" />
            </div>
            <div className={`${card} p-3.5`}>
              <div className="flex items-start justify-between"><span className="text-[13px] font-medium text-slate-700">Tasks today</span><span className="text-2xl font-bold" style={{ color: ORANGE }}>27</span></div>
              <p className="mt-2 text-xs text-slate-500">20 done, 7 overdue</p>
              <CalendarDays className="mt-2 h-4 w-4 ml-auto" style={{ color: INDIGO }} aria-hidden="true" />
            </div>
            <div className={`${card} p-3.5`}>
              <div className="flex items-start justify-between"><span className="text-[13px] font-medium text-slate-700">Critical issues</span><span className="text-2xl font-bold text-red-600">{open}</span></div>
              <p className="mt-2 text-xs text-slate-500">{open ? 'Need your attention' : 'All clear'}</p>
              <AlertTriangle className="mt-2 h-4 w-4 ml-auto text-red-500" aria-hidden="true" />
            </div>
          </div>

          <div className={`${card} mt-4 p-4`}>
            <h4 className="flex items-center gap-2 text-[15px] font-medium text-slate-900"><AlertTriangle className="h-4 w-4 text-red-500" aria-hidden="true" /> Issues that need the manager</h4>
            <ul className="mt-3 space-y-2">
              {issues.map(i => (
                <li key={i.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 rounded-lg border border-slate-100 p-3">
                  <span className={`hidden sm:block h-2 w-2 shrink-0 rounded-full ${i.resolved ? 'bg-green-500' : 'bg-red-500'}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm ${i.resolved ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{i.title}</p>
                    <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><User className="h-3 w-3" aria-hidden="true" />{i.owner}</span>
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" aria-hidden="true" />{i.place}</span>
                      <span>{i.due}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {pendingIds.has(i.id) && <Pending />}
                    {i.resolved ? <Chip label="Resolved" color="#15803D" bg="#DCFCE7" /> : (
                      <>
                        <Chip {...LEVEL[i.level]} />
                        <button type="button" onClick={() => resolveIssue(i)} className={`rounded-md px-3 py-1 text-xs font-medium text-white hover:opacity-90 ${btn}`} style={{ background: INDIGO }}>
                          Resolve<span className="sr-only">: {i.title}</span>
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <div className="mt-5 space-y-3">
          <button type="button" onClick={() => { setScreen('task'); setTab('checklist'); }} className={`${card} w-full p-4 text-left hover:border-[#4F46E5] transition-colors ${btn}`}>
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg" style={{ background: '#EEF0FF', color: INDIGO }}><Wrench className="h-5 w-5" aria-hidden="true" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">Oil change and filter replacement</p>
                <p className="text-xs text-slate-500">Gas Compressor Unit #1, Field Station Alpha</p>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 flex-1 rounded-full bg-slate-100"><div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: ORANGE }} /></div>
              <span className="text-xs text-slate-600">{taskDone ? 'Completed' : `${progress}% done`}</span>
            </div>
          </button>
          {[
            { t: 'Pressure check', e: 'Hydraulic Power Unit', d: 'Due 2:00 PM' },
            { t: 'Weekly inspection', e: 'Pump Station Alpha', d: 'Due tomorrow' },
          ].map(j => (
            <div key={j.t} className={`${card} flex items-center gap-3 p-4`}>
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><ClipboardList className="h-5 w-5" aria-hidden="true" /></div>
              <div className="min-w-0 flex-1"><p className="text-sm font-medium text-slate-900">{j.t}</p><p className="text-xs text-slate-500">{j.e}</p></div>
              <span className="text-xs text-slate-500">{j.d}</span>
            </div>
          ))}
          <p className="flex items-start gap-2 rounded-xl bg-[#F2F7FF] p-3 text-xs text-slate-600"><CloudOff className="mt-0.5 h-4 w-4 shrink-0" style={{ color: INDIGO }} aria-hidden="true" /> Everything you do here is saved on this device first, so a dead signal never loses a job.</p>
        </div>
      )}
    </div>
  );

  const Equipment = (
    <div>
      <h3 className="text-[22px] font-bold text-slate-900 leading-tight">Equipment registry</h3>
      <p className="text-sm text-slate-500">Every asset, its condition and its open work</p>
      <div role="group" aria-label="Filter equipment by status" className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {(Object.keys(STATUS) as EquipStatus[]).map(s => (
          <button
            key={s}
            type="button"
            aria-pressed={filter === s}
            onClick={() => setFilter(f => (f === s ? 'all' : s))}
            className={`${card} p-3.5 text-left transition-colors ${btn} ${filter === s ? 'ring-2 ring-[#4F46E5]' : 'hover:border-slate-300'}`}
          >
            <span className="flex items-start justify-between"><span className="text-[13px] font-medium" style={{ color: STATUS[s].color }}>{STATUS[s].label}</span><span className="text-2xl font-bold" style={{ color: STATUS[s].color }}>{countOf(s)}</span></span>
            <span className="mt-1 block text-xs text-slate-500">{filter === s ? 'Showing only these' : 'Assets'}</span>
          </button>
        ))}
      </div>
      <ul className="mt-4 grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {shown.map(e => {
          const inner = (
            <>
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg" style={{ background: STATUS[e.status].bg, color: STATUS[e.status].color }}><Wrench className="h-5 w-5" aria-hidden="true" /></div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{e.name}</p>
                  <p className="text-xs text-slate-500">{e.type}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span>Condition</span><span className="font-medium text-slate-700">{e.condition}%</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${e.condition}%`, background: e.condition > 80 ? '#65A30D' : e.condition > 60 ? ORANGE : '#DC2626' }} /></div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Chip {...STATUS[e.status]} />
                {e.task && <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: INDIGO }}>1 open task <ChevronRight className="h-3 w-3" aria-hidden="true" /></span>}
              </div>
            </>
          );
          return (
            <li key={e.id}>
              {e.task ? (
                <button type="button" onClick={() => { setScreen('task'); setTab('checklist'); }} className={`${card} block w-full p-3.5 text-left hover:border-[#4F46E5] transition-colors ${btn}`}>{inner}</button>
              ) : (
                <div className={`${card} p-3.5`}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );

  const Task = (
    <div>
      <button type="button" onClick={() => setScreen(role === 'manager' ? 'equipment' : 'dashboard')} className={`inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:border-slate-300 ${btn}`}>
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back
      </button>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[22px] font-bold text-slate-900 leading-tight">Oil change and filter replacement</h3>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">T-001, Gas Compressor Unit #1
            {taskDone ? <Chip label="Completed" color="#15803D" bg="#DCFCE7" /> : <Chip label="In progress" color="#4338CA" bg="#E0E7FF" />}
            <Chip label="High priority" color="#C2410C" bg="#FFEDD5" />
            {pendingIds.has('task') && <Pending />}
          </p>
        </div>
        <button
          type="button"
          onClick={completeTask}
          disabled={taskDone || doneSteps < steps.length}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-40 disabled:cursor-not-allowed ${btn}`}
          style={{ background: INDIGO }}
        >
          {taskDone ? 'Task completed' : 'Complete task'}
        </button>
      </div>
      {!taskDone && doneSteps < steps.length && <p className="mt-2 text-xs text-slate-500">Tick every step to complete the task.</p>}

      <dl className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { l: 'Due', v: 'Today' },
          { l: 'Progress', v: `${progress}%` },
          { l: 'Time spent', v: '2h 15m' },
          { l: 'Assignee', v: 'Mike Chen' },
        ].map(f => (
          <div key={f.l} className={`${card} p-3`}><dt className="text-xs text-slate-500">{f.l}</dt><dd className="mt-0.5 text-base font-medium text-slate-900">{f.v}</dd></div>
        ))}
      </dl>

      <div role="tablist" aria-label="Task sections" className="mt-4 grid grid-cols-3 rounded-lg bg-[#F9E9E9] p-1 text-[13px]">
        {(['checklist', 'photos', 'history'] as const).map(k => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`ut-tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`ut-panel-${k}`}
            onClick={() => setTab(k)}
            className={`rounded-md py-1.5 font-medium capitalize transition-colors ${btn} ${tab === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {k}{k === 'photos' && photos.length > 0 ? ` (${photos.length})` : ''}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`ut-panel-${tab}`} aria-labelledby={`ut-tab-${tab}`} className={`${card} mt-3 p-3`}>
        {tab === 'checklist' && (
          <ul className="divide-y divide-slate-100">
            {steps.map(s => (
              <li key={s.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={s.done}
                  disabled={taskDone}
                  onClick={() => toggleStep(s)}
                  className={`flex w-full items-center gap-3 rounded-md px-2 py-2.5 text-left text-sm hover:bg-slate-50 disabled:hover:bg-transparent ${btn}`}
                >
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border transition-colors ${s.done ? 'border-transparent text-white' : 'border-slate-300 bg-white'}`} style={s.done ? { background: INDIGO } : undefined} aria-hidden="true">
                    {s.done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className={`flex-1 ${s.done ? 'text-slate-500' : 'text-slate-900'}`}>{s.label}</span>
                  {pendingIds.has(s.id) && <Pending />}
                </button>
              </li>
            ))}
          </ul>
        )}
        {tab === 'photos' && (
          <div>
            <p className="px-1 text-xs text-slate-500">Photos are proof the job was done. They wait on the device until there is signal.</p>
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
              {photos.map((at, n) => (
                <div key={n} className="relative aspect-square overflow-hidden rounded-lg" style={{ background: 'linear-gradient(135deg,#334155,#64748B)' }}>
                  <Wrench className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-white/60" aria-hidden="true" />
                  <span className="absolute bottom-1 left-1 rounded bg-black/50 px-1 text-[10px] text-white">{at}</span>
                  {pendingIds.has(`photo-${n}`) && <CloudOff className="absolute right-1 top-1 h-3.5 w-3.5 text-amber-300" aria-label="Waiting to sync" />}
                </div>
              ))}
              <button type="button" onClick={addPhoto} className={`grid aspect-square place-items-center rounded-lg border-2 border-dashed border-slate-300 text-slate-500 hover:border-[#4F46E5] hover:text-[#4F46E5] ${btn}`}>
                <span className="flex flex-col items-center gap-1 text-xs"><Camera className="h-5 w-5" aria-hidden="true" />Add photo</span>
              </button>
            </div>
          </div>
        )}
        {tab === 'history' && (
          changes.length === 0 ? <p className="px-1 py-2 text-sm text-slate-500">No changes yet. Tick a step or add a photo.</p> : (
            <ul className="divide-y divide-slate-100">
              {changes.map(c => (
                <li key={c.id} className="flex items-center gap-3 px-1 py-2 text-sm">
                  <span className="w-16 shrink-0 text-xs text-slate-400">{c.at}</span>
                  <span className="flex-1 text-slate-800">{c.label}</span>
                  {c.synced ? <span className="text-[11px] font-medium text-green-700">Synced</span> : <Pending />}
                </li>
              ))}
            </ul>
          )
        )}
      </div>
    </div>
  );

  const Settings = (
    <div>
      <h3 className="text-[22px] font-bold text-slate-900 leading-tight">Settings</h3>
      <p className="text-sm text-slate-500">Integrations: how reminders and updates reach the team</p>
      <ul className="mt-5 grid sm:grid-cols-2 gap-3">
        {INTEGRATIONS.map(({ key, name, text, Icon }) => (
          <li key={key} className={`${card} p-4`}>
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: '#EEF0FF', color: INDIGO }}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">{name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{text}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                {links[key] ? <Chip label="Connected" color="#15803D" bg="#DCFCE7" /> : <Chip label="Not connected" color="#B91C1C" bg="#FEE2E2" />}
                {pendingIds.has(`link-${key}`) && <Pending />}
              </span>
              <button type="button" onClick={() => toggleLink(key)} className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${btn} ${links[key] ? 'border-slate-200 text-slate-700 hover:border-slate-300' : 'border-transparent text-white'}`} style={links[key] ? undefined : { background: INDIGO }}>
                {links[key] ? 'Disconnect' : 'Connect'}<span className="sr-only"> {name}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-slate-500">Resolve an issue or complete a task and see which channel the update goes out on.</p>
    </div>
  );

  const body = { dashboard: Dashboard, equipment: Equipment, task: Task, settings: Settings }[screen];

  return (
    <div
      className="relative overflow-hidden rounded-[22px] border border-border bg-[#FBF9F9] text-slate-900 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)]"
      style={{ fontFamily: "Roboto, 'Inter', system-ui, sans-serif" }}
    >
      {/* Window bar */}
      <div className="hidden md:flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-[#FF5F57]" aria-hidden="true" /><span className="h-3 w-3 rounded-full bg-[#FEBC2E]" aria-hidden="true" /><span className="h-3 w-3 rounded-full bg-[#28C840]" aria-hidden="true" />
        <span className="ml-3 text-xs text-slate-500">UpTime, interactive demo with sample data</span>
        <button type="button" onClick={reset} className={`ml-auto inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs text-slate-500 hover:text-slate-900 ${btn}`}><RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset demo</button>
      </div>

      {/* App bar */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
        <Logo />
        <div className="ml-4 hidden lg:flex flex-1 max-w-sm items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-400" aria-hidden="true">Search equipment, tasks or team members <Search className="h-3.5 w-3.5" /></div>
        <div className="ml-auto flex items-center gap-2">
          <Bell className="hidden sm:block h-4 w-4 text-slate-400" aria-hidden="true" />
          <button
            type="button"
            onClick={toggleSignal}
            aria-pressed={!online}
            className={`relative inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${btn} ${online ? 'bg-green-50 text-green-800 hover:bg-green-100' : 'bg-amber-100 text-amber-900 hover:bg-amber-200'}`}
          >
            {!online && !reduce && <span className="absolute inset-0 rounded-full ring-2 ring-amber-400/60 animate-pulse" aria-hidden="true" />}
            {syncing ? <RefreshCw className={`h-3.5 w-3.5 ${reduce ? '' : 'animate-spin'}`} aria-hidden="true" /> : online ? <Wifi className="h-3.5 w-3.5" aria-hidden="true" /> : <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{syncing ? 'Syncing' : online ? 'Online' : 'Offline'}</span>
            <span className="hidden sm:inline text-[11px] opacity-70">· {online ? 'turn signal off' : 'turn signal on'}</span>
          </button>
          <button type="button" onClick={reset} className={`md:hidden grid h-7 w-7 place-items-center rounded-full text-slate-500 hover:bg-slate-100 ${btn}`} aria-label="Reset demo"><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /></button>
        </div>
      </div>

      {/* Signal strip */}
      <div aria-live="polite" className="text-xs">
        {(!online || syncing || pendingCount > 0) && (
          <div className={`flex items-center gap-2 px-4 py-2 ${syncing ? 'bg-[#EEF0FF] text-[#3730A3]' : 'bg-amber-50 text-amber-900'}`}>
            {syncing ? <RefreshCw className={`h-3.5 w-3.5 ${reduce ? '' : 'animate-spin'}`} aria-hidden="true" /> : <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />}
            {syncing
              ? `Signal is back. Syncing ${pendingCount} ${pendingCount === 1 ? 'change' : 'changes'}…`
              : pendingCount > 0
                ? `No signal. ${pendingCount} ${pendingCount === 1 ? 'change is' : 'changes are'} saved on this device and will sync when the signal returns.`
                : 'No signal. Keep working: what you do now is saved on this device.'}
          </div>
        )}
      </div>

      <div className="flex h-[600px] md:h-[580px]">
        {/* Sidebar (tablet and up) */}
        <nav aria-label="UpTime demo" className="hidden md:flex w-48 shrink-0 flex-col gap-1 border-r border-slate-200 bg-white p-3">
          {NAV.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              aria-current={screen === key ? 'page' : undefined}
              onClick={() => { setScreen(key); if (key === 'task') setTab('checklist'); }}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${btn} ${screen === key ? 'text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              style={screen === key ? { background: INDIGO } : undefined}
            >
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
              {key === 'dashboard' && open > 0 && screen !== key && <span className="ml-auto rounded-full bg-red-100 px-1.5 text-[10px] text-red-700">{open}</span>}
            </button>
          ))}
          <div className="mt-3 border-t border-slate-100 pt-3" aria-hidden="true">
            {OTHER_NAV.map(l => <p key={l} className="px-3 py-1.5 text-[12px] text-slate-400">{l}</p>)}
          </div>
        </nav>

        {/* Screen */}
        <div ref={scroller} className="relative flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-6">
          {body}
        </div>
      </div>

      {/* Bottom tabs (phone) */}
      <nav aria-label="UpTime demo" className="md:hidden absolute inset-x-0 bottom-0 grid grid-cols-4 border-t border-slate-200 bg-white">
        {NAV.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            aria-current={screen === key ? 'page' : undefined}
            onClick={() => { setScreen(key); if (key === 'task') setTab('checklist'); }}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${btn} ${screen === key ? '' : 'text-slate-500'}`}
            style={screen === key ? { color: INDIGO } : undefined}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />{label}
          </button>
        ))}
      </nav>

      {/* Toasts */}
      <div aria-live="polite" className="pointer-events-none absolute bottom-16 md:bottom-4 right-3 left-3 md:left-auto flex flex-col items-end gap-2">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`max-w-xs rounded-lg px-3 py-2 text-xs shadow-lg ${t.tone === 'offline' ? 'bg-amber-900 text-amber-50' : t.tone === 'info' ? 'bg-slate-800 text-white' : 'bg-[#312E81] text-white'} ${reduce ? '' : 'animate-in fade-in slide-in-from-bottom-2'}`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
});

UptimeDemo.displayName = 'UptimeDemo';
export default UptimeDemo;
