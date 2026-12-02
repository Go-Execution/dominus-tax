import { useMemo, useState } from 'react';
import {
  Activity, BadgeDollarSign, Bell, Bot, CalendarDays, CheckCircle2, ChevronDown, CircleDollarSign, ContactRound, Crown,
  FileCheck2, FileText, Filter, FolderOpen, GraduationCap, LayoutDashboard, LogOut, Mail, Menu, MessageSquareText, MoreHorizontal, PanelLeftClose,
  Megaphone, Phone, Plus, RefreshCw, Search, Send, Settings, ShoppingBag, Sparkles, Target, TrendingUp, UserRoundCheck, Users, WalletCards, Workflow, X,
} from 'lucide-react';
import type { CrmJourney, CrmRecord, CrmView, DashboardData } from './model';
import CalendarView from './CalendarView';
import RecordsPreview from './RecordsPreview';
import TaxFirmPreview from './TaxFirmPreview';
import BusinessPreview from './BusinessPreview';

interface WorkspaceProps {
  data: DashboardData | null;
  isPreview: boolean;
  loading: boolean;
  error: string | null;
  identityName: string;
  authToken?: string;
  activeView: CrmView;
  selectedJourney: CrmJourney;
  journeyFilter: CrmJourney | 'all';
  searchInput: string;
  updatingId: string | null;
  onViewChange: (view: CrmView) => void;
  onJourneyChange: (journey: CrmJourney) => void;
  onJourneyFilterChange: (journey: CrmJourney | 'all') => void;
  onPageChange: (page: number) => void;
  onSearchInput: (value: string) => void;
  onSearch: () => void;
  onRefresh: () => void;
  onSignOut?: () => void;
  onDismissError: () => void;
  onOpenRecord: (record: CrmRecord) => void;
  onUpdateRecord: (record: CrmRecord, changes: Record<string, unknown>) => void;
  onAddLead: () => void;
}

const primaryNavigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pipeline', label: 'Pipeline', icon: TrendingUp },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
] as const;

const recordsNavigation = [
  { id: 'consultants', label: 'Consultants', icon: UserRoundCheck },
  { id: 'clients', label: 'Clients', icon: ContactRound },
  { id: 'intakes', label: 'Intakes', icon: FileCheck2 },
  { id: 'returns', label: 'Tax Returns', icon: FileText },
  { id: 'forms', label: 'Forms', icon: FolderOpen },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'refunds', label: 'Refund Tracking', icon: CircleDollarSign },
] as const;

const firmNavigation = [
  { id: 'services', label: 'Services & Pricing', icon: BadgeDollarSign },
  { id: 'deadlines', label: 'Deadlines & Updates', icon: CalendarDays },
  { id: 'efile', label: 'Signatures & E-file', icon: FileCheck2 },
  { id: 'fees', label: 'Fees & Payouts', icon: CircleDollarSign },
  { id: 'conversations', label: 'Activity Log', icon: MessageSquareText },
  { id: 'reviews', label: 'Business Reviews', icon: Send },
  { id: 'reports', label: 'Reports', icon: TrendingUp },
] as const;

const businessNavigation = [
  { id: 'opportunities', label: 'Opportunities', icon: Target },
  { id: 'payments', label: 'Payments', icon: WalletCards },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'memberships', label: 'Dominus 360 Memberships', icon: Crown },
  { id: 'swag', label: 'Dominus Swag', icon: ShoppingBag },
] as const;

const teamNavigation = [
  { id: 'onboarding', label: 'Onboarding', icon: UserRoundCheck },
  { id: 'training', label: 'Training', icon: GraduationCap },
  { id: 'automations', label: 'Automations', icon: Workflow },
  { id: 'campaigns', label: 'Campaigns', icon: Send },
] as const;

const viewLabels: Record<CrmView, { title: string; eyebrow: string; description: string }> = {
  overview: { title: 'Command Center', eyebrow: 'CRM Overview', description: 'Your lead flow, follow-ups, and client movement at a glance.' },
  pipeline: { title: 'Opportunity Pipeline', eyebrow: 'Sales Workspace', description: 'Move every prospect from new inquiry to active client.' },
  contacts: { title: 'Contacts', eyebrow: 'Client Directory', description: 'Search, review, and manage every relationship from one place.' },
  calendar: { title: 'Calendar', eyebrow: 'Team Schedule', description: 'See due tasks and follow-ups across your CRM.' },
  automations: { title: 'Automations', eyebrow: 'Workflow Engine', description: 'Follow-up sequences that keep working while your team is busy.' },
  campaigns: { title: 'Campaigns', eyebrow: 'Email & SMS', description: 'Create focused outreach for leads, clients, and tax-season reminders.' },
  consultants: { title: 'Consultants', eyebrow: 'Dominus Team', description: 'Review consultant workload, credentials, training, and required paperwork.' },
  clients: { title: 'Client 360', eyebrow: 'Client Records', description: 'One complete client history with demographics, returns, forms, documents, and refund status.' },
  intakes: { title: 'Client Intakes', eyebrow: 'Intake Center', description: 'Track every new intake from submission through document review.' },
  returns: { title: 'Tax Returns', eyebrow: 'Return Management', description: 'Follow each return from preparation through signature, filing, and acceptance.' },
  forms: { title: 'Forms', eyebrow: 'Forms Library', description: 'Keep IRS forms, signed agreements, and client forms organized in one place.' },
  onboarding: { title: 'Consultant Onboarding', eyebrow: 'Team Setup', description: 'Issue credentials, create profiles, collect paperwork, and prepare each consultant for training.' },
  training: { title: 'Dominus 360 Training', eyebrow: 'Team Development', description: 'Assign required courses, training dates, and monitor consultant completion.' },
  documents: { title: 'Documents', eyebrow: 'Secure Files', description: 'A unified view of client and consultant paperwork.' },
  refunds: { title: 'Refund Tracking', eyebrow: 'Client Refunds', description: 'See return and refund progress with clear next actions.' },
  services: { title: 'Services & Pricing', eyebrow: 'Service Catalog', description: 'Control what Dominus offers, client pricing, and the consultant split.' },
  deadlines: { title: 'Tax Deadlines & Updates', eyebrow: 'Deadline Calendar', description: 'See tax due dates, required actions, training dates, programs, and future tax updates.' },
  efile: { title: 'Signatures & E-file', eyebrow: 'Filing Control', description: 'Track Form 8879 signatures, acknowledgments, rejections, and documented fixes.' },
  fees: { title: 'Fees & Payouts', eyebrow: 'Client Money', description: 'Connect quoted fees, collections, and the 70/30 consultant payout.' },
  conversations: { title: 'Activity Log', eyebrow: 'Client Communications', description: 'Record every phone call, text, email, meeting, contact, and internal note.' },
  reviews: { title: 'Business Reviews', eyebrow: 'Client Experience', description: 'Track review requests, responses, ratings, and follow-up actions.' },
  reports: { title: 'Firm Reporting', eyebrow: 'Weekly Owner View', description: 'Revenue by consultant, acquisition cost by channel, and intake-to-filed cycle time.' },
  opportunities: { title: 'Opportunities', eyebrow: 'Growth Pipeline', description: 'Track the value, probability, owner, and next step for every open opportunity.' },
  payments: { title: 'Payments', eyebrow: 'Revenue & Payouts', description: 'See incoming revenue, outstanding balances, consultant payouts, and recent transactions.' },
  marketing: { title: 'Marketing', eyebrow: 'Campaign Performance', description: 'Monitor marketing spend, publishing activity, comments, likes, and channel performance.' },
  memberships: { title: 'Dominus 360 Memberships', eyebrow: 'Recurring Programs', description: 'Create plans and review the active members enrolled under every membership.' },
  swag: { title: 'Dominus Swag', eyebrow: 'Merchandise & Orders', description: 'Manage Dominus merchandise, inventory, order activity, and merchandise revenue.' },
};

function initials(record: CrmRecord) {
  return `${record.contact.firstName[0] || ''}${record.contact.lastName[0] || ''}`.toUpperCase();
}

function shortDate(value: string | null) {
  if (!value) return 'No due date';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'No due date' : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

function EmptyState({ message }: { message: string }) {
  return <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-8 text-center"><Users className="h-8 w-8 text-dominus-gold/45" /><p className="mt-4 font-medium text-white/70">{message}</p><p className="mt-1 text-sm text-white/35">Website submissions will appear here automatically.</p></div>;
}

export default function CrmWorkspace(props: WorkspaceProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { data } = props;
  const meta = viewLabels[props.activeView];
  const workspaceDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const primaryActionLabel = props.activeView === 'clients' ? 'New Client' : props.activeView === 'consultants' ? 'New Consultant' : 'Add lead';
  const runPrimaryAction = () => {
    if (props.activeView === 'clients') { document.getElementById('new-client-button')?.click(); return; }
    if (props.activeView === 'consultants') { document.getElementById('new-consultant-button')?.click(); return; }
    props.onAddLead();
  };

  const stageGroups = useMemo(() => {
    if (!data) return [];
    return data.stages
      .filter((stage) => stage.pipeline?.journey === props.selectedJourney)
      .sort((a, b) => (a.position || 0) - (b.position || 0))
      .map((stage) => ({ stage, records: data.records.filter((record) => record.stage.id === stage.id) }));
  }, [data, props.selectedJourney]);

  const closeAndNavigate = (view: CrmView) => {
    props.onViewChange(view);
    setMobileNavOpen(false);
  };

  const sidebar = <>
    <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-4">
      <button type="button" onClick={() => { window.location.assign('/'); }} className="flex items-center gap-3 text-left" aria-label="Return to Dominus website">
        <img src="/logo-320.webp" alt="" className="h-8 w-8 rounded-xl object-cover" />
        <span><span className="block font-display text-xs font-semibold tracking-[0.18em] text-dominus-gold-light">DOMINUS</span><span className="mt-0.5 block text-[8px] uppercase tracking-[0.2em] text-white/35">Command Portal</span></span>
      </button>
      <button onClick={() => setMobileNavOpen(false)} className="rounded-lg p-2 text-white/45 lg:hidden" aria-label="Close navigation"><X className="h-5 w-5" /></button>
    </div>
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-4" aria-label="CRM navigation">
      <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.24em] text-white/25">Workspace</p>
      {primaryNavigation.map(({ id, label, icon: Icon }) => {
        const active = props.activeView === id;
        return <button key={id} type="button" onClick={() => closeAndNavigate(id)} className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] transition ${active ? 'bg-dominus-emerald text-white shadow-emerald-glow' : 'text-white/50 hover:bg-white/[0.05] hover:text-white'}`} aria-current={active ? 'page' : undefined}><Icon className={`h-4 w-4 ${active ? 'text-dominus-gold-light' : 'text-white/35 group-hover:text-dominus-gold'}`} /><span className="font-medium">{label}</span></button>;
      })}
      <p className="mb-2 mt-5 px-3 text-[8px] font-bold uppercase tracking-[0.22em] text-white/25">Records</p>
      {recordsNavigation.map(({ id, label, icon: Icon }) => { const active = props.activeView === id; return <button key={id} type="button" onClick={() => closeAndNavigate(id)} className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] transition ${active ? 'bg-dominus-emerald text-white shadow-emerald-glow' : 'text-white/50 hover:bg-white/[0.05] hover:text-white'}`} aria-current={active ? 'page' : undefined}><Icon className={`h-4 w-4 ${active ? 'text-dominus-gold-light' : 'text-white/35 group-hover:text-dominus-gold'}`} /><span className="font-medium">{label}</span>{id === 'clients' && data && <span className="ml-auto rounded-full bg-white/10 px-1.5 py-0.5 text-[9px]">{data.metrics.total}</span>}</button>; })}
      <p className="mb-2 mt-5 px-3 text-[8px] font-bold uppercase tracking-[0.22em] text-white/25">Tax operations</p>
      {firmNavigation.map(({ id, label, icon: Icon }) => { const active = props.activeView === id; return <button key={id} type="button" onClick={() => closeAndNavigate(id)} className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] transition ${active ? 'bg-dominus-emerald text-white shadow-emerald-glow' : 'text-white/50 hover:bg-white/[0.05] hover:text-white'}`} aria-current={active ? 'page' : undefined}><Icon className={`h-4 w-4 ${active ? 'text-dominus-gold-light' : 'text-white/35 group-hover:text-dominus-gold'}`} /><span className="font-medium">{label}</span></button>; })}
      <p className="mb-2 mt-5 px-3 text-[8px] font-bold uppercase tracking-[0.22em] text-white/25">Growth & commerce</p>
      {businessNavigation.map(({ id, label, icon: Icon }) => { const active = props.activeView === id; return <button key={id} type="button" onClick={() => closeAndNavigate(id)} className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] transition ${active ? 'bg-dominus-emerald text-white shadow-emerald-glow' : 'text-white/50 hover:bg-white/[0.05] hover:text-white'}`} aria-current={active ? 'page' : undefined}><Icon className={`h-4 w-4 ${active ? 'text-dominus-gold-light' : 'text-white/35 group-hover:text-dominus-gold'}`} /><span className="font-medium">{label}</span></button>; })}
      <p className="mb-2 mt-5 px-3 text-[8px] font-bold uppercase tracking-[0.22em] text-white/25">Team & outreach</p>
      {teamNavigation.map(({ id, label, icon: Icon }) => { const active = props.activeView === id; return <button key={id} type="button" onClick={() => closeAndNavigate(id)} className={`group flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] transition ${active ? 'bg-dominus-emerald text-white shadow-emerald-glow' : 'text-white/50 hover:bg-white/[0.05] hover:text-white'}`} aria-current={active ? 'page' : undefined}><Icon className={`h-4 w-4 ${active ? 'text-dominus-gold-light' : 'text-white/35 group-hover:text-dominus-gold'}`} /><span className="font-medium">{label}</span></button>; })}
      <p className="mb-2 mt-5 px-3 text-[8px] font-bold uppercase tracking-[0.22em] text-white/25">System</p>
      <button type="button" disabled title="Settings are coming later" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] text-white/35"><Settings className="h-4 w-4" /> Settings</button>
    </nav>
    <div className="border-t border-white/[0.07] p-4">
      <div className="rounded-2xl border border-dominus-gold/15 bg-dominus-gold/[0.06] p-4"><div className="flex items-center gap-2 text-xs font-semibold text-dominus-gold-light"><Sparkles className="h-4 w-4" /> Tax season ready</div><p className="mt-2 text-[11px] leading-relaxed text-white/35">Lead capture and pipeline records are the current workspace. Messaging setup is pending.</p></div>
    </div>
  </>;

  return <div className="min-h-screen bg-[#080b0a] text-dominus-text-primary">
    <a href="#crm-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-dominus-gold focus:px-4 focus:py-2 focus:text-black">Skip to CRM content</a>
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[228px] flex-col border-r border-white/[0.07] bg-[#0c100e] lg:flex">{sidebar}</aside>
    {mobileNavOpen && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Close navigation" className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} /><aside className="relative flex h-full w-[286px] max-w-[86vw] flex-col border-r border-white/10 bg-[#0c100e]">{sidebar}</aside></div>}

    <div className="lg:pl-[228px]">
      <header className="sticky top-0 z-30 flex h-16 items-center border-b border-white/[0.07] bg-[#080b0a]/90 px-4 backdrop-blur-xl sm:px-5 xl:px-6">
        <button onClick={() => setMobileNavOpen(true)} className="mr-3 rounded-xl border border-white/10 p-2.5 text-white/65 lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
        <div className="hidden max-w-sm flex-1 items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 sm:flex"><Search className="h-4 w-4 text-white/25" /><input value={props.searchInput} onChange={(event) => props.onSearchInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') props.onSearch(); }} placeholder="Search contacts, email, phone…" className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-white/25" /><kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-white/25">⌘K</kbd></div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3"><button onClick={props.onRefresh} disabled={props.loading} className="rounded-xl border border-white/[0.08] p-2.5 text-white/45 transition hover:border-dominus-gold/30 hover:text-dominus-gold disabled:opacity-40" aria-label="Refresh CRM"><RefreshCw className={`h-[18px] w-[18px] ${props.loading ? 'animate-spin' : ''}`} /></button><button disabled title="Notifications are not connected yet" className="relative rounded-xl border border-white/[0.08] p-2.5 text-white/25" aria-label="Notifications are not connected yet"><Bell className="h-[18px] w-[18px]" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-dominus-gold" /></button><div className="relative"><button onClick={() => setProfileOpen((current) => !current)} className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] py-1.5 pl-1.5 pr-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-dominus-emerald text-xs font-bold text-white">{props.identityName.slice(0, 1).toUpperCase()}</span><span className="hidden text-left md:block"><span className="block text-xs font-semibold">{props.identityName}</span><span className="block text-[10px] text-white/35">Administrator</span></span><ChevronDown className="h-3.5 w-3.5 text-white/35" /></button>{profileOpen && <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-[#121714] p-2 shadow-2xl"><button onClick={() => { window.location.assign('/'); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-white/60 hover:bg-white/5 hover:text-white"><PanelLeftClose className="h-4 w-4" /> Website</button>{props.onSignOut && <button onClick={props.onSignOut} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-300/75 hover:bg-red-400/10"><LogOut className="h-4 w-4" /> Sign out</button>}</div>}</div></div>
      </header>

      <main id="crm-main" className="px-4 py-5 sm:px-5 xl:px-6 xl:py-6">
        {props.isPreview && <div className="mb-6 flex items-center gap-3 rounded-xl border border-sky-400/20 bg-sky-400/[0.07] px-4 py-3 text-xs text-sky-100"><Sparkles className="h-4 w-4 shrink-0 text-sky-300" /><span><strong>Local preview data.</strong> The interface is interactive; production records will come from Supabase when the project is active.</span></div>}
        {props.error && !props.isPreview && <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm text-red-100" role="alert"><span>{props.error}</span><button onClick={props.onDismissError} aria-label="Dismiss error"><X className="h-4 w-4" /></button></div>}
        {props.activeView !== 'overview' && <section className="crm-command-header mb-5 flex flex-col justify-between gap-6 px-5 py-5 sm:flex-row sm:items-end sm:px-6"><div className="relative z-10"><p className="text-[9px] font-bold uppercase tracking-[0.24em] text-dominus-gold/75">{meta.eyebrow}</p><h1 className="mt-1.5 font-serif text-2xl font-semibold sm:text-3xl">{meta.title}</h1><p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/45 sm:text-[13px]">{meta.description}</p></div><div className="relative z-10 flex shrink-0 items-end gap-3"><div className="hidden text-right md:block"><p className="text-[8px] font-bold uppercase tracking-[0.2em] text-dominus-gold/55">Dominus workspace</p><p className="mt-1 text-[11px] text-white/45">{workspaceDate}</p></div><button type="button" onClick={runPrimaryAction} className="inline-flex items-center gap-2 rounded-xl border border-dominus-gold/35 bg-black/35 px-3.5 py-2.5 text-[11px] font-semibold text-dominus-gold-light hover:bg-dominus-gold/15"><Plus className="h-3.5 w-3.5" /> {primaryActionLabel}</button></div></section>}

        {props.activeView === 'overview' && <Overview data={data} onNavigate={props.onViewChange} />}
        {props.activeView === 'pipeline' && <Pipeline groups={stageGroups} profiles={data?.profiles || []} selectedJourney={props.selectedJourney} onJourneyChange={props.onJourneyChange} pagination={data?.pagination} metrics={data?.metrics} onPageChange={props.onPageChange} updatingId={props.updatingId} onOpenRecord={props.onOpenRecord} onUpdateRecord={props.onUpdateRecord} />}
        {props.activeView === 'contacts' && <Contacts data={data} journeyFilter={props.journeyFilter} onJourneyFilterChange={props.onJourneyFilterChange} onPageChange={props.onPageChange} searchInput={props.searchInput} onSearchInput={props.onSearchInput} onSearch={props.onSearch} onOpenRecord={props.onOpenRecord} />}
        {props.activeView === 'calendar' && <CalendarView token={props.authToken} preview={props.isPreview} />}
        {props.activeView === 'automations' && <Automations />}
        {props.activeView === 'campaigns' && <Campaigns />}
        {(['consultants','clients','intakes','returns','forms','onboarding','training','documents','refunds'] as const).includes(props.activeView as never) && <RecordsPreview view={props.activeView as 'consultants' | 'clients' | 'intakes' | 'returns' | 'forms' | 'onboarding' | 'training' | 'documents' | 'refunds'} />}
        {(['services','deadlines','efile','fees','conversations','reviews','reports'] as const).includes(props.activeView as never) && <TaxFirmPreview view={props.activeView as 'services' | 'deadlines' | 'efile' | 'fees' | 'conversations' | 'reviews' | 'reports'} />}
        {(['opportunities','payments','marketing','memberships','swag'] as const).includes(props.activeView as never) && <BusinessPreview view={props.activeView as 'opportunities' | 'payments' | 'marketing' | 'memberships' | 'swag'} />}
      </main>
    </div>
  </div>;
}

function Overview({ data, onNavigate }: { data: DashboardData | null; onNavigate: (view: CrmView) => void }) {
  if (!data) return <EmptyState message="CRM data is currently unavailable" />;
  const operations = [
    { label: 'Return Reviews', value: data.metrics.taxClients, detail: 'Client returns in the active workspace', icon: FileCheck2, view: 'returns' as CrmView },
    { label: 'Team Tasks', value: data.metrics.needsAttention, detail: 'Items that need action today', icon: Activity, view: 'calendar' as CrmView },
    { label: 'Consultant Onboarding', value: data.metrics.consultants, detail: 'Consultant records in progress', icon: UserRoundCheck, view: 'onboarding' as CrmView },
  ];
  const commandCenters = [
    { title: 'Onboarding Command Center', description: 'Agreements, PTIN checks, compliance and access', icon: UserRoundCheck, view: 'onboarding' as CrmView },
    { title: 'Client Operations Center', description: 'Intakes, documents, returns and communications', icon: ContactRound, view: 'clients' as CrmView },
    { title: 'Tax Forms Command Center', description: 'Searchable federal forms and research links', icon: FolderOpen, view: 'forms' as CrmView },
    { title: 'Amendment Command Center', description: 'Corrections, documentation and return tracking', icon: RefreshCw, view: 'efile' as CrmView },
    { title: 'Training & Compliance', description: 'Academy lessons, due diligence and procedures', icon: GraduationCap, view: 'training' as CrmView },
    { title: 'Software & Banking', description: 'Tax software, payouts, banking products and tools', icon: WalletCards, view: 'payments' as CrmView },
    { title: 'Service Bureau Center', description: 'Dominus resources, enrollment, pricing and support', icon: BadgeDollarSign, view: 'services' as CrmView },
    { title: 'Marketing Command Center', description: 'Campaigns, website leads, referrals and partnerships', icon: Megaphone, view: 'marketing' as CrmView },
    { title: 'Operations & Support', description: 'Office procedures, reports and review requests', icon: Settings, view: 'reports' as CrmView },
  ];
  const onboardingItems = [
    { label: 'Signed Dominus consultant agreement', done: true },
    { label: 'Consultant application received', done: true },
    { label: 'PTIN verification', done: true },
    { label: 'Software setup & access confirmed', done: false },
    { label: 'Dominus 360 training access', done: false },
  ];
  const panelClass = 'border border-dominus-gold/25 bg-[linear-gradient(135deg,rgba(17,23,20,.96),rgba(8,11,10,.98))] shadow-[inset_0_1px_0_rgba(255,223,139,.08),0_14px_35px_rgba(0,0,0,.22)]';
  return <div className="space-y-5">
    <section className="relative isolate overflow-hidden border border-dominus-gold/30 bg-[#0d120f] px-5 py-7 sm:px-8 sm:py-9" aria-labelledby="overview-welcome-title"><div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_35%,rgba(7,95,67,.38),transparent_31%),linear-gradient(105deg,rgba(0,0,0,.96)_18%,rgba(10,20,16,.83)_60%,rgba(137,102,25,.15))]" /><div className="absolute right-[8%] top-1/2 -z-10 hidden h-44 w-44 -translate-y-1/2 rounded-full border border-dominus-gold/15 bg-dominus-emerald/20 blur-[1px] lg:block" /><div className="max-w-3xl"><p className="text-[9px] font-bold uppercase tracking-[0.3em] text-dominus-gold">Dominus 360 · All-access workspace</p><h1 id="overview-welcome-title" className="mt-3 max-w-2xl font-serif text-3xl font-semibold leading-[1.02] text-white sm:text-5xl">Welcome to your <span className="text-dominus-gold-light">Dominus command dashboard.</span></h1><p className="mt-4 max-w-xl text-xs leading-6 text-white/45 sm:text-sm">One operational workspace to manage clients, returns, consultant activity, compliance, marketing and support.</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => onNavigate('onboarding')} className="bg-dominus-gold px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-black hover:bg-dominus-gold-light">Enter onboarding →</button><button type="button" onClick={() => onNavigate('forms')} className="border border-dominus-gold/35 bg-black/30 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-dominus-gold-light hover:bg-dominus-gold/10">Explore tax forms →</button></div></div></section>

    <section aria-labelledby="operations-heading"><h2 id="operations-heading" className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-dominus-gold-light">Operations at a glance</h2><div className="grid gap-3 md:grid-cols-3">{operations.map(({ label, value, detail, icon: Icon, view }) => <button key={label} type="button" onClick={() => onNavigate(view)} className={`${panelClass} group p-4 text-left transition hover:-translate-y-0.5 hover:border-dominus-gold/55`}><div className="flex items-start justify-between"><span className="flex h-8 w-8 items-center justify-center border border-dominus-gold/25 bg-dominus-gold/[0.07] text-dominus-gold"><Icon className="h-4 w-4" /></span><span className="font-serif text-3xl text-dominus-gold-light">{value}</span></div><h3 className="mt-4 text-sm font-semibold">{label}</h3><p className="mt-1 text-[10px] leading-relaxed text-white/35">{detail}</p></button>)}</div></section>

    <section aria-labelledby="command-centers-heading"><h2 id="command-centers-heading" className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-dominus-gold-light">Explore your command centers</h2><div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">{commandCenters.map(({ title, description, icon: Icon, view }) => <button key={title} type="button" onClick={() => onNavigate(view)} className={`${panelClass} group min-h-36 p-4 text-left transition hover:-translate-y-0.5 hover:border-dominus-gold/55`}><span className="flex h-8 w-8 items-center justify-center border border-dominus-gold/25 bg-dominus-gold/[0.07] text-dominus-gold"><Icon className="h-4 w-4" /></span><h3 className="mt-4 font-serif text-lg font-semibold text-white/90">{title}</h3><p className="mt-1 text-[11px] leading-relaxed text-white/38">{description}</p><span className="mt-4 block text-[10px] font-bold text-dominus-gold transition group-hover:translate-x-1">Open command center →</span></button>)}</div></section>

    <section className="grid gap-4 xl:grid-cols-[1.12fr_.88fr]"><article className={`${panelClass} p-5 sm:p-6`}><div className="flex items-end justify-between border-b border-white/[0.07] pb-4"><div><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-dominus-gold">Consultant readiness</p><h2 className="mt-1 font-serif text-xl">Consultant onboarding</h2></div><span className="text-[10px] text-white/30">3 of 5 complete</span></div><div className="mt-3 divide-y divide-white/[0.06]">{onboardingItems.map((item) => <div key={item.label} className="flex items-center gap-3 py-3.5"><span className={`flex h-5 w-5 items-center justify-center border ${item.done ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300' : 'border-white/15 text-white/20'}`}>{item.done && <CheckCircle2 className="h-3.5 w-3.5" />}</span><span className={`text-xs ${item.done ? 'text-white/65' : 'text-white/42'}`}>{item.label}</span></div>)}</div><button type="button" onClick={() => onNavigate('onboarding')} className="mt-4 border border-dominus-gold/30 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-dominus-gold hover:bg-dominus-gold/10">Open onboarding →</button></article>
      <article className={`${panelClass} p-5 sm:p-6`}><p className="text-[9px] font-bold uppercase tracking-[0.18em] text-dominus-gold">Quick access</p><h2 className="mt-1 font-serif text-xl">Frequently used work areas</h2><div className="mt-5 grid gap-2 sm:grid-cols-2">{[{ label:'Client Intake', view:'intakes' as CrmView },{ label:'IRS Form Library', view:'forms' as CrmView },{ label:'Tax Returns', view:'returns' as CrmView },{ label:'Tax Training', view:'training' as CrmView },{ label:'Service Bureau', view:'services' as CrmView },{ label:'Return Review', view:'efile' as CrmView }].map((item) => <button key={item.label} type="button" onClick={() => onNavigate(item.view)} className="border border-dominus-gold/25 bg-dominus-gold/[0.045] px-3 py-3 text-left text-[11px] font-semibold text-dominus-gold-light hover:border-dominus-gold/55 hover:bg-dominus-gold/10">{item.label} ↗</button>)}</div><div className="mt-6 border-t border-white/[0.07] pt-5"><p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">Access and security</p><p className="mt-2 text-[11px] leading-5 text-white/38">Workspace access is organized by role for owners, administrators, consultants and clients. Each role receives only its authorized tools and information.</p><button type="button" disabled className="mt-4 border border-white/10 px-3 py-2 text-[10px] font-semibold text-white/28">Secure support center</button></div></article></section>
  </div>;
}

function Pipeline({
  groups, profiles, selectedJourney, onJourneyChange, pagination, metrics,
  onPageChange, updatingId, onOpenRecord, onUpdateRecord,
}: {
  groups: Array<{ stage: DashboardData['stages'][number]; records: CrmRecord[] }>;
  profiles: DashboardData['profiles'];
  selectedJourney: CrmJourney;
  onJourneyChange: (journey: CrmJourney) => void;
  pagination?: DashboardData['pagination'];
  metrics?: DashboardData['metrics'];
  onPageChange: (page: number) => void;
  updatingId: string | null;
  onOpenRecord: (record: CrmRecord) => void;
  onUpdateRecord: (record: CrmRecord, changes: Record<string, unknown>) => void;
}) {
  const [dragRecordId, setDragRecordId] = useState<string | null>(null);
  const [dropStageId, setDropStageId] = useState<string | null>(null);
  const selectedCount = selectedJourney === 'tax-client' ? metrics?.taxClients : metrics?.consultants;
  const records = groups.flatMap((group) => group.records);

  const dropOnStage = (stageId: string, recordId: string) => {
    const record = records.find((item) => item.id === recordId);
    setDragRecordId(null);
    setDropStageId(null);
    if (record && record.stage.id !== stageId && updatingId !== record.id) {
      onUpdateRecord(record, { stageId });
    }
  };

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-[#101512] p-4 sm:p-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-dominus-gold/70">Choose a pipeline</p>
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Opportunity pipelines">
          {([
            { journey: 'tax-client', label: 'Tax clients', count: metrics?.taxClients },
            { journey: 'consultant', label: 'Consultant recruitment', count: metrics?.consultants },
          ] as const).map(({ journey, label, count }) => <button
            key={journey}
            type="button"
            role="tab"
            aria-selected={selectedJourney === journey}
            onClick={() => onJourneyChange(journey)}
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${selectedJourney === journey ? 'border-dominus-gold/50 bg-dominus-gold/10 text-dominus-gold-light' : 'border-white/10 text-white/50 hover:border-white/20 hover:text-white'}`}
          >{label}<span className="ml-2 text-white/40">{count ?? '—'}</span></button>)}
        </div>
      </div>
      <p className="max-w-xs text-xs leading-relaxed text-white/40">
        Drag an opportunity to another stage, or use its stage menu for keyboard access.
      </p>
    </div>

    {!groups.length ? <EmptyState message="No pipeline stages are configured" /> : <>
      <div className="overflow-x-auto pb-4" aria-label={selectedJourney === 'tax-client' ? 'Tax client opportunity board' : 'Consultant recruitment board'}>
        <div className="grid w-max gap-3" style={{ gridTemplateColumns: `repeat(${groups.length}, minmax(238px, 238px))` }}>
          {groups.map(({ stage, records: stageRecords }) => <section
            key={stage.id}
            aria-label={`${stage.name} pipeline stage`}
            onDragOver={(event) => { if (dragRecordId) { event.preventDefault(); setDropStageId(stage.id); } }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropStageId(null); }}
            onDrop={(event) => { event.preventDefault(); dropOnStage(stage.id, event.dataTransfer.getData('text/plain') || dragRecordId || ''); }}
            className={`min-h-[310px] rounded-2xl border p-3 transition-colors ${dropStageId === stage.id ? 'border-dominus-gold/70 bg-dominus-gold/[0.08]' : 'border-white/[0.07] bg-[#0d110f]'}`}
          >
            <div className="mb-3 flex items-start justify-between gap-2 px-1">
              <div className="min-w-0">
                <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: stage.color || '#C9A227' }} />
                <h2 className="text-xs font-semibold uppercase tracking-wide text-white/70">{stage.name}</h2>
              </div>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/45">{stageRecords.length}</span>
            </div>
            <div className="space-y-3">
              {stageRecords.map((record) => <article
                key={record.id}
                draggable={updatingId !== record.id}
                onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', record.id); setDragRecordId(record.id); }}
                onDragEnd={() => { setDragRecordId(null); setDropStageId(null); }}
                className={`group rounded-xl border bg-[#151b17] p-4 shadow-lg transition ${dragRecordId === record.id ? 'border-dominus-gold/60 opacity-50' : 'border-white/[0.075] hover:border-dominus-gold/25'}`}
              >
                <button type="button" onClick={() => onOpenRecord(record)} className="w-full text-left">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-dominus-emerald/25 text-[11px] font-bold text-emerald-100">{initials(record)}</span>
                    <span className={`rounded-full px-2 py-1 text-[9px] font-semibold uppercase ${record.priority === 'urgent' ? 'bg-red-400/10 text-red-300' : record.priority === 'high' ? 'bg-amber-400/10 text-amber-200' : 'bg-white/[0.05] text-white/35'}`}>{record.priority}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold">{record.contact.firstName} {record.contact.lastName}</p>
                  <p className="mt-1 truncate text-[11px] text-white/40">{record.contact.email || record.contact.phone || 'No contact details'}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                    <span className="flex items-center gap-1.5 text-[10px] text-white/40"><CalendarDays className="h-3.5 w-3.5 text-dominus-gold/65" /> {shortDate(record.nextActionAt)}</span>
                    <span className="max-w-20 truncate text-[10px] text-white/35">{record.ownerName || 'Unassigned'}</span>
                  </div>
                </button>
                <label className="mt-3 block">
                  <span className="sr-only">Move {record.contact.firstName} to another stage</span>
                  <select disabled={updatingId === record.id} value={record.stage.id} onChange={(event) => onUpdateRecord(record, { stageId: event.target.value })} className="w-full rounded-lg border border-white/[0.09] bg-black/25 px-2 py-2 text-[10px] text-white/60 outline-none focus:border-dominus-gold/40">
                    {groups.map(({ stage: option }) => <option key={option.id} value={option.id}>Move to {option.name}</option>)}
                  </select>
                </label>
                {!record.assignedTo && profiles.length > 0 && <button type="button" onClick={() => onUpdateRecord(record, { assignedTo: profiles[0].id })} className="mt-2 text-[10px] font-semibold text-dominus-gold/75 hover:text-dominus-gold">Assign to {profiles[0].fullName}</button>}
              </article>)}
              {stageRecords.length === 0 && <div className="rounded-xl border border-dashed border-white/[0.08] px-4 py-8 text-center text-[11px] text-white/30">No opportunities in this stage</div>}
            </div>
          </section>)}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-white/40">
        <span>Showing {records.length} of {pagination?.total ?? selectedCount ?? records.length} opportunities</span>
        {pagination && pagination.totalPages > 1 && <div className="flex items-center gap-3">
          <button type="button" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)} className="rounded-lg border border-white/10 px-3 py-2 text-white/60 disabled:opacity-30">Previous</button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => onPageChange(pagination.page + 1)} className="rounded-lg border border-white/10 px-3 py-2 text-white/60 disabled:opacity-30">Next</button>
        </div>}
      </div>
    </>}
  </div>;
}

function Contacts({
  data, journeyFilter, onJourneyFilterChange, onPageChange,
  searchInput, onSearchInput, onSearch, onOpenRecord,
}: {
  data: DashboardData | null;
  journeyFilter: CrmJourney | 'all';
  onJourneyFilterChange: (journey: CrmJourney | 'all') => void;
  onPageChange: (page: number) => void;
  searchInput: string;
  onSearchInput: (value: string) => void;
  onSearch: () => void;
  onOpenRecord: (record: CrmRecord) => void;
}) {
  const filters = [
    { value: 'all', label: 'All contacts', count: data?.metrics.total },
    { value: 'tax-client', label: 'Tax clients', count: data?.metrics.taxClients },
    { value: 'consultant', label: 'Consultants', count: data?.metrics.consultants },
  ] as const;

  return <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101512]">
    <div className="flex flex-col gap-4 border-b border-white/[0.07] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl">Contact directory</h2>
          <p className="mt-1 text-xs text-white/40">Filter people by their Dominus journey.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-lg border border-dominus-gold/20 px-3 py-2 text-xs text-dominus-gold-light/70"><Plus className="h-4 w-4" /> Manual entry coming next</span>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Contact lists">
        {filters.map(({ value, label, count }) => <button
          key={value}
          type="button"
          aria-pressed={journeyFilter === value}
          onClick={() => onJourneyFilterChange(value)}
          className={`rounded-lg border px-3 py-2 text-xs transition ${journeyFilter === value ? 'border-dominus-gold/40 bg-dominus-gold/10 text-dominus-gold-light' : 'border-white/10 text-white/45 hover:text-white'}`}
        ><Filter className="mr-1.5 inline h-3.5 w-3.5" />{label}<span className="ml-2 text-white/35">{count ?? '—'}</span></button>)}
      </div>
      <form onSubmit={(event) => { event.preventDefault(); onSearch(); }} className="flex w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-black/20 px-3 sm:max-w-md">
        <Search className="h-4 w-4 text-white/35" />
        <label className="sr-only" htmlFor="crm-contact-search">Search contacts</label>
        <input id="crm-contact-search" value={searchInput} onChange={(event) => onSearchInput(event.target.value)} placeholder="Name, email or phone" className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-white/25" />
        <button type="submit" className="text-xs font-semibold text-dominus-gold-light">Search</button>
      </form>
    </div>
    {data?.records.length ? <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left">
        <thead className="bg-black/20 text-[9px] font-bold uppercase tracking-[0.16em] text-white/35">
          <tr><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Journey / source</th><th className="px-5 py-3">Stage</th><th className="px-5 py-3">Owner</th><th className="px-5 py-3">Next action</th><th className="px-5 py-3"><span className="sr-only">Actions</span></th></tr>
        </thead>
        <tbody>{data.records.map((record) => <tr key={record.id} className="border-t border-white/[0.055] transition hover:bg-white/[0.025]">
          <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-dominus-emerald/25 text-[11px] font-bold text-emerald-100">{initials(record)}</span><div><p className="text-sm font-semibold">{record.contact.firstName} {record.contact.lastName}</p><p className="mt-0.5 text-[10px] text-white/40">{record.contact.email || record.contact.phone || 'No contact details'}</p></div></div></td>
          <td className="px-5 py-4 text-xs text-white/45"><span className="block font-semibold text-white/60">{record.contact.journey === 'consultant' ? 'Consultant' : 'Tax client'}</span><span className="mt-1 block">{record.contact.leadSource}</span></td>
          <td className="px-5 py-4"><span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 text-[10px] text-white/55">{record.stage.name}</span></td>
          <td className="px-5 py-4 text-xs text-white/45">{record.ownerName || 'Unassigned'}</td>
          <td className="px-5 py-4"><p className="max-w-48 truncate text-xs text-white/55">{record.nextAction || 'Not set'}</p><p className="mt-1 text-[10px] text-white/30">{shortDate(record.nextActionAt)}</p></td>
          <td className="px-5 py-4"><button type="button" onClick={() => onOpenRecord(record)} className="rounded-lg border border-white/[0.08] px-3 py-2 text-[10px] font-semibold text-dominus-gold hover:border-dominus-gold/30">Open</button></td>
        </tr>)}</tbody>
      </table>
    </div> : <div className="p-5"><EmptyState message="No contacts found" /></div>}
    {data && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-4 text-xs text-white/40">
      <span>Showing {data.records.length} of {data.pagination.total} contacts</span>
      {data.pagination.totalPages > 1 && <div className="flex items-center gap-3">
        <button type="button" disabled={data.pagination.page <= 1} onClick={() => onPageChange(data.pagination.page - 1)} className="rounded-lg border border-white/10 px-3 py-2 text-white/60 disabled:opacity-30">Previous</button>
        <span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
        <button type="button" disabled={data.pagination.page >= data.pagination.totalPages} onClick={() => onPageChange(data.pagination.page + 1)} className="rounded-lg border border-white/10 px-3 py-2 text-white/60 disabled:opacity-30">Next</button>
      </div>}
    </div>}
  </section>;
}

function Automations() {
  const flows = [
    { name: 'New lead instant response', trigger: 'Website form submitted', channels: ['SMS', 'Email'], status: 'Draft', icon: Sparkles, stats: 'Provider required' },
    { name: 'Consultation reminders', trigger: 'Appointment booked', channels: ['SMS', 'Email'], status: 'Draft', icon: CalendarDays, stats: 'Provider required' },
    { name: 'Incomplete onboarding', trigger: 'Form not completed in 24h', channels: ['Email'], status: 'Draft', icon: ContactRound, stats: 'Needs content review' },
    { name: 'No-show recovery', trigger: 'Appointment marked no-show', channels: ['SMS'], status: 'Draft', icon: RefreshCw, stats: 'Provider required' },
  ];
  return <div className="space-y-5"><div className="rounded-2xl border border-dominus-gold/15 bg-gradient-to-br from-dominus-emerald/25 to-[#101512] p-6 sm:p-8"><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2 text-xs font-semibold text-dominus-gold-light"><Bot className="h-4 w-4" /> Automation command center</div><h2 className="mt-3 font-serif text-2xl sm:text-3xl">Follow up without chasing every lead</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/45">These are proposed follow-up flows. Message delivery and workflow activation will be available after provider setup.</p></div><span className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-dominus-gold/25 px-4 py-3 text-xs text-dominus-gold-light/70"><Plus className="h-4 w-4" /> Workflow builder planned</span></div></div><section className="grid gap-4 lg:grid-cols-2">{flows.map(({ name, trigger, channels, status, icon: Icon, stats }) => <article key={name} className="rounded-2xl border border-white/[0.07] bg-[#101512] p-5"><div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-dominus-emerald/20"><Icon className="h-5 w-5 text-emerald-300" /></span><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${status === 'Active' ? 'bg-emerald-400/10 text-emerald-300' : status === 'Draft' ? 'bg-white/[0.05] text-white/35' : 'bg-dominus-gold/10 text-dominus-gold-light'}`}>{status}</span></div><h3 className="mt-4 font-semibold">{name}</h3><p className="mt-1 text-xs text-white/35">When: {trigger}</p><div className="mt-5 flex items-center gap-2">{channels.map((channel) => <span key={channel} className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-black/20 px-2.5 py-1.5 text-[10px] text-white/50">{channel === 'SMS' ? <Phone className="h-3 w-3" /> : <Mail className="h-3 w-3" />}{channel}</span>)}<span className="ml-auto text-[10px] text-white/25">{stats}</span></div><div className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-4"><span className="h-2 w-2 rounded-full bg-dominus-gold" /><span className="h-px flex-1 bg-gradient-to-r from-dominus-gold/50 to-white/10" /><span className="h-2 w-2 rounded-full bg-dominus-emerald" /><span className="h-px flex-1 bg-gradient-to-r from-dominus-emerald/50 to-white/10" /><span className="h-2 w-2 rounded-full bg-white/25" /></div></article>)}</section></div>;
}

function Campaigns() {
  const campaigns = [
    { name: '2027 tax season opening', audience: 'All active leads', channel: 'Email + SMS', status: 'Draft' },
    { name: 'Document checklist reminder', audience: 'Onboarding clients', channel: 'Email', status: 'Draft' },
    { name: 'Consultation follow-up', audience: 'Contacted leads', channel: 'SMS', status: 'Draft' },
  ];
  return <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"><section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101512]"><div className="flex items-center justify-between border-b border-white/[0.07] p-5"><div><h2 className="font-serif text-xl">Campaign concepts</h2><p className="mt-1 text-xs text-white/35">Example messages; none are scheduled or sent</p></div><span className="text-xs text-dominus-gold-light/70">Channel setup pending</span></div><div className="divide-y divide-white/[0.06]">{campaigns.map((campaign) => <div key={campaign.name} className="grid gap-3 p-5 sm:grid-cols-[1fr_150px_100px_36px] sm:items-center"><div><p className="text-sm font-semibold">{campaign.name}</p><p className="mt-1 text-[10px] text-white/30">Audience: {campaign.audience}</p></div><span className="text-xs text-white/45">{campaign.channel}</span><span className={`w-fit rounded-full px-2.5 py-1 text-[9px] font-bold uppercase ${campaign.status === 'Active' ? 'bg-emerald-400/10 text-emerald-300' : campaign.status === 'Ready' ? 'bg-dominus-gold/10 text-dominus-gold-light' : 'bg-white/[0.05] text-white/35'}`}>{campaign.status}</span><span aria-hidden="true" className="text-white/20"><MoreHorizontal className="h-4 w-4" /></span></div>)}</div></section><aside className="rounded-2xl border border-white/[0.07] bg-[#101512] p-5"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-dominus-gold/10"><Send className="h-5 w-5 text-dominus-gold-light" /></span><h2 className="mt-4 font-serif text-xl">Channel setup</h2><p className="mt-2 text-sm leading-relaxed text-white/38">Connect verified sending providers before campaigns can go live.</p><div className="mt-6 space-y-3"><div className="flex items-center justify-between rounded-xl border border-white/[0.07] p-3"><span className="flex items-center gap-2 text-xs text-white/55"><Mail className="h-4 w-4" /> Business email</span><span className="text-[10px] text-amber-200">Pending</span></div><div className="flex items-center justify-between rounded-xl border border-white/[0.07] p-3"><span className="flex items-center gap-2 text-xs text-white/55"><Phone className="h-4 w-4" /> SMS number</span><span className="text-[10px] text-amber-200">Pending</span></div></div><p className="mt-5 text-xs text-white/35">Email and SMS sending are not connected.</p></aside></div>;
}
