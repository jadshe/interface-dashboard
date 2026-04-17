import React, { useEffect, useMemo, useRef, useState } from 'react';

const INSPECTIONS = [
  {
    id: 'INS-2025-018',
    location: 'Platform 7',
    type: 'Incident Investigation',
    date: '2025-01-10',
    inspector: 'OSHA Region 6',
    status: 'open',
    summary:
      'Contractor fall through corroded grating. Investigation ongoing. OSHA requesting full documentation package including 2023 structural inspection report.',
    findings: [
      {
        severity: 'critical',
        description: 'Grating inspection records from 2023 not located',
        osha_ref: '1910.22(b)',
      },
      {
        severity: 'high',
        description: 'Contractor safety orientation documentation incomplete',
        osha_ref: '1910.1200(h)',
      },
    ],
  },
  {
    id: 'INS-2025-012',
    location: 'Platform 3',
    type: 'Monthly Safety Walkthrough',
    date: '2025-01-08',
    inspector: 'Mike Thibodaux',
    status: 'pass',
    summary: 'Inspection complete. No issues identified. All personnel PPE compliant.',
    findings: [],
  },
  {
    id: 'INS-2025-006',
    location: 'Fourchon Processing',
    type: 'PSM Audit',
    date: '2025-01-05',
    inspector: 'External - Process Safety Corp',
    status: 'fail',
    summary:
      'Annual process safety management review. Two significant findings require immediate remediation.',
    findings: [
      {
        severity: 'high',
        description: 'P&IDs for compressor unit not updated after 2024 modification',
        osha_ref: '1910.119(d)(3)',
      },
      {
        severity: 'medium',
        description: '3 operators missing annual refresher training',
        osha_ref: '1910.119(g)(2)',
      },
    ],
  },
  {
    id: 'INS-2024-287',
    location: 'Platform 7',
    type: 'Structural Integrity Check',
    date: '2024-12-15',
    inspector: 'Dave Landry',
    status: 'pass',
    summary:
      'Quarterly structural inspection completed. All grating sections within tolerance.',
    findings: [],
  },
  {
    id: 'INS-2024-265',
    location: 'Platform 12',
    type: 'Monthly Safety Walkthrough',
    date: '2024-12-10',
    inspector: 'Mike Thibodaux',
    status: 'fail',
    summary: 'PPE violations observed during shift change.',
    findings: [
      {
        severity: 'medium',
        description: '2 workers without safety glasses in designated area',
        osha_ref: '1910.133(a)(1)',
      },
    ],
  },
  {
    id: 'INS-2024-251',
    location: 'Morgan City Terminal',
    type: 'Fire Suppression Test',
    date: '2024-12-01',
    inspector: 'External - Acadian Fire',
    status: 'pass',
    summary: 'Annual fire system certification completed. Inspection complete.',
    findings: [],
  },
  {
    id: 'INS-2024-234',
    location: 'Platform 3',
    type: 'Confined Space Entry Audit',
    date: '2024-11-20',
    inspector: 'Rachel Mouton',
    status: 'fail',
    summary:
      'Permit and atmospheric monitoring issues identified during active tank work.',
    findings: [
      {
        severity: 'critical',
        description: 'Entry permit expired during active tank work',
        osha_ref: '1910.146(e)(5)',
      },
      {
        severity: 'high',
        description: 'Gas monitor calibration 2 weeks overdue',
        osha_ref: '1910.146(c)(5)',
      },
    ],
  },
  {
    id: 'INS-2024-218',
    location: 'Fourchon Processing',
    type: 'Monthly Safety Walkthrough',
    date: '2024-11-12',
    inspector: 'Rachel Mouton',
    status: 'pass',
    summary: 'Routine inspection. Minor housekeeping items addressed on-site. Inspection complete.',
    findings: [],
  },
];

const PLATFORMS = [
  'Platform 7',
  'Platform 3',
  'Fourchon Processing',
  'Platform 12',
  'Morgan City Terminal',
];

const TYPE_OPTIONS = [
  'Incident Investigation',
  'Monthly Safety Walkthrough',
  'PSM Audit',
  'Structural Integrity Check',
  'Confined Space Entry Audit',
  'Fire Suppression Test',
];

const T = {
  sidebar: '#111318',
  page: '#f8f8f7',
  card: '#ffffff',
  border: '#e5e4e0',
  text: '#111318',
  muted: '#6b7280',
  red: '#dc2626',
  amber: '#d97706',
  green: '#16a34a',
  blue: '#2563eb',
  navActive: '#1e2229',
  oshaCard: '#18080a',
};

const CHAT_RESPONSES = {
  'What documents does OSHA need from me?':
    'For INS-2025-018, OSHA Region 6 has identified two documentation gaps: the 2023 grating inspection report for Platform 7 (OSHA ref 1910.22(b)) and the contractor safety orientation certificate for the injured worker (OSHA ref 1910.1200(h)). I\'d recommend uploading both to the Documents tab and linking them to the incident record before your next correspondence deadline.',
  'Show me all open findings on Platform 7':
    'Platform 7 has 2 open findings, both tied to the active OSHA investigation (INS-2025-018): a critical finding for the missing 2023 grating inspection records, and a high severity finding for incomplete contractor orientation documentation. The December 2024 structural integrity check (INS-2024-287) came back clean — no findings.',
  'Which inspections are overdue?':
    'Based on your inspection register, the Platform 7 grating-specific inspection has no record on file for 2023, which is the core compliance gap in the current OSHA case. Additionally, the Fourchon Processing P&IDs flagged in the PSM audit (INS-2025-006) have not been updated since the 2024 compressor modification. I\'d flag both of these as priority remediation items.',
};

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function daysSinceIncident() {
  const start = new Date('2025-01-10T12:00:00');
  const end = new Date();
  return Math.max(0, Math.floor((end - start) / 86400000));
}

function statusBadgeStyle(status) {
  const base = {
    display: 'inline-block',
    padding: '3px 8px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    fontFamily: '"DM Sans", system-ui, sans-serif',
  };
  if (status === 'pass')
    return { ...base, background: 'rgba(22, 163, 74, 0.12)', color: T.green };
  if (status === 'fail')
    return { ...base, background: 'rgba(220, 38, 38, 0.12)', color: T.red };
  return { ...base, background: 'rgba(37, 99, 235, 0.12)', color: T.blue };
}

function findingSeverityStyle(sev) {
  const u = String(sev).toUpperCase();
  const base = {
    display: 'inline-block',
    padding: '2px 6px',
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.06em',
  };
  if (u === 'CRITICAL') return { ...base, background: 'rgba(220, 38, 38, 0.12)', color: T.red };
  if (u === 'HIGH') return { ...base, background: 'rgba(217, 119, 6, 0.15)', color: T.amber };
  if (u === 'MEDIUM') return { ...base, background: 'rgba(217, 119, 6, 0.1)', color: T.amber };
  return { ...base, background: 'rgba(22, 163, 74, 0.12)', color: T.green };
}

const SITE_BARS = [
  { name: 'Platform 7', level: 'critical', pct: 32 },
  { name: 'Platform 3', level: 'warning', pct: 54 },
  { name: 'Fourchon Processing', level: 'warning', pct: 48 },
  { name: 'Platform 12', level: 'warning', pct: 58 },
  { name: 'Morgan City Terminal', level: 'healthy', pct: 91 },
];

function barColor(level) {
  if (level === 'critical') return T.red;
  if (level === 'healthy') return T.green;
  return T.amber;
}

export default function App() {
  const [tab, setTab] = useState('situation');
  const [platformScope, setPlatformScope] = useState(null);
  const [registerExpandId, setRegisterExpandId] = useState(null);

  const selectPlatform = (name) => {
    setPlatformScope(name);
    setTab('register');
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        fontFamily: '"DM Sans", system-ui, sans-serif',
        color: T.text,
        background: T.page,
        boxSizing: 'border-box',
      }}
    >
      <Sidebar tab={tab} setTab={setTab} onPlatformClick={selectPlatform} />
      <div style={{ marginLeft: 240, flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Header title={TAB_LABELS[tab]} />
        <main style={{ flex: 1, padding: '24px 28px 40px' }}>
          {tab === 'situation' && (
            <SituationRoom
              onViewFullRecord={() => {
                setRegisterExpandId('INS-2025-018');
                setTab('register');
              }}
              onUploadMissing={() => setTab('documents')}
            />
          )}
          {tab === 'register' && (
            <InspectionRegister
              platformScope={platformScope}
              setPlatformScope={setPlatformScope}
              expandId={registerExpandId}
              onExpandedConsumed={() => setRegisterExpandId(null)}
            />
          )}
          {tab === 'documents' && <DocumentsPage />}
          {tab === 'ask' && <AskInterface />}
        </main>
      </div>
    </div>
  );
}

const TAB_LABELS = {
  situation: 'Situation Room',
  register: 'Inspection Register',
  documents: 'Documents',
  ask: 'Ask Interface',
};

function Sidebar({ tab, setTab, onPlatformClick }) {
  const items = [
    ['situation', 'Situation Room'],
    ['register', 'Inspection Register'],
    ['documents', 'Documents'],
    ['ask', 'Ask Interface'],
  ];
  return (
    <aside
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: 240,
        background: T.sidebar,
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        padding: '22px 14px',
        zIndex: 20,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ marginBottom: 28, paddingLeft: 8 }}>
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 10,
            letterSpacing: '0.14em',
            color: '#9ca3af',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          Interface
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: T.navActive,
              border: `1px solid ${T.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 13,
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            IF
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}>Gulf Coast Energy</div>
            <div style={{ fontSize: 11, color: '#9ca3af' }}>HSE Command</div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        {items.map(([id, label]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '11px 14px',
                marginBottom: 4,
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: active ? 600 : 500,
                fontFamily: 'inherit',
                background: active ? T.navActive : 'transparent',
                color: active ? '#fff' : '#d1d5db',
              }}
            >
              {label}
            </button>
          );
        })}

        <div
          style={{
            marginTop: 22,
            marginBottom: 8,
            paddingLeft: 8,
            fontSize: 10,
            letterSpacing: '0.12em',
            color: '#6b7280',
            textTransform: 'uppercase',
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          Asset context
        </div>
        {PLATFORMS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPlatformClick(p)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              width: '100%',
              padding: '7px 8px',
              border: 'none',
              background: 'transparent',
              color: '#cbd5e1',
              cursor: 'pointer',
              fontSize: 12,
              fontFamily: 'inherit',
              textAlign: 'left',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                background: '#4b5563',
                flexShrink: 0,
              }}
            />
            {p}
          </button>
        ))}
      </nav>

      <div style={{ borderTop: `1px solid ${T.navActive}`, paddingTop: 14, paddingLeft: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 13 }}>Raquel Torres</div>
        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>HSE Director</div>
      </div>
    </aside>
  );
}

function Header({ title }) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        height: 56,
        background: T.card,
        borderBottom: `1px solid ${T.border}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 28px',
        boxSizing: 'border-box',
      }}
    >
      <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }}>{title}</h1>
    </header>
  );
}

function SituationRoom({ onViewFullRecord, onUploadMissing }) {
  const days = daysSinceIncident();
  const recent = useMemo(() => {
    return [...INSPECTIONS].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  }, []);

  return (
    <div style={{ maxWidth: 1280 }}>
      {/* OSHA card */}
      <div
        style={{
          background: T.oshaCard,
          border: `1px solid #3f2028`,
          borderRadius: 8,
          padding: '24px 28px',
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: 24,
          alignItems: 'start',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#fbbf24',
              marginBottom: 10,
            }}
          >
            Active OSHA investigation
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: '#fff', lineHeight: 1.2, marginBottom: 8 }}>
            Platform 7 — Contractor Fall Incident
          </div>
          <div style={{ fontSize: 14, color: '#d6d3d1', marginBottom: 18 }}>
            Opened Jan 10, 2025 · INS-2025-018 · OSHA Region 6
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                background: 'rgba(220, 38, 38, 0.25)',
                color: '#fecaca',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              CRITICAL: 2023 grating report not located
            </span>
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                background: 'rgba(234, 88, 12, 0.2)',
                color: '#fed7aa',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              HIGH: Contractor orientation incomplete
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right', minWidth: 160 }}>
          <div style={{ fontSize: 11, color: '#a8a29e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
            Days since incident
          </div>
          <div style={{ fontSize: 42, fontWeight: 700, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1 }}>
            {days}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 18, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <button type="button" onClick={onViewFullRecord} style={btnPrimary()}>
              View Full Record
            </button>
            <button type="button" onClick={onUploadMissing} style={btnSecondaryDark()}>
              Upload Missing Document
            </button>
          </div>
        </div>
      </div>

      {/* Three columns */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <Card title="Open items">
          <OpenItem
            sev="critical"
            title="INS-2025-018"
            line="OSHA investigation — Platform 7"
          />
          <OpenItem
            sev="warning"
            title="INS-2025-006"
            line="PSM audit failure — P&IDs not updated (Fourchon)"
          />
          <OpenItem
            sev="critical"
            title="INS-2024-234"
            line="Confined space permit expired during active work — Platform 3"
          />
        </Card>

        <Card title="Recent activity">
          {recent.map((r) => (
            <div
              key={r.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
                padding: '10px 0',
                borderBottom: `1px solid ${T.border}`,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{r.type}</div>
                <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>
                  {r.location} · {formatDate(r.date)}
                </div>
              </div>
              <span style={statusBadgeStyle(r.status)}>
                {r.status === 'pass' ? 'Pass' : r.status === 'fail' ? 'Fail' : 'Open'}
              </span>
            </div>
          ))}
        </Card>

        <Card title="Site health">
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: T.muted }}>Overall</span>
              <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em' }}>64%</span>
            </div>
            <div style={{ fontSize: 12, color: T.muted, marginBottom: 14 }}>5 passed inspections out of 8 on file</div>
            {SITE_BARS.map((s) => (
              <div key={s.name} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: T.muted, marginBottom: 4 }}>
                  <span>{s.name}</span>
                  <span style={{ textTransform: 'capitalize' }}>{s.level}</span>
                </div>
                <div style={{ height: 6, background: '#f3f2ef', borderRadius: 999, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${s.pct}%`,
                      height: '100%',
                      background: barColor(s.level),
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <StatBlock label="Total inspections" value={8} hint="On register" />
        <StatBlock label="Failed" value={3} hint="Require follow-up" />
        <StatBlock label="Open investigations" value={1} hint="Regulatory case" pulse />
        <StatBlock label="Critical findings" value={3} hint="Across all sites" />
      </div>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <section
      style={{
        background: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        padding: 18,
        minHeight: 280,
        boxSizing: 'border-box',
      }}
    >
      <h2
        style={{
          margin: '0 0 14px',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: T.muted,
        }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function OpenItem({ sev, title, line }) {
  const dot =
    sev === 'critical' ? T.red : T.amber;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '10px 0',
        borderBottom: `1px solid ${T.border}`,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          background: dot,
          marginTop: 5,
          flexShrink: 0,
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 13, color: T.muted, marginTop: 2, lineHeight: 1.4 }}>{line}</div>
      </div>
      <span style={{ fontSize: 18, color: T.muted, lineHeight: 1 }} aria-hidden>
        →
      </span>
    </div>
  );
}

function StatBlock({ label, value, hint, pulse }) {
  return (
    <div
      style={{
        background: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        padding: '18px 20px',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: T.muted }}>
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
        <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em' }}>{value}</span>
        {pulse && (
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: T.red,
              animation: 'pulse-dot 1.4s ease-in-out infinite',
            }}
          />
        )}
      </div>
      <div style={{ fontSize: 12, color: T.muted, marginTop: 6 }}>{hint}</div>
    </div>
  );
}

function InspectionRegister({ platformScope, setPlatformScope, expandId, onExpandedConsumed }) {
  const [search, setSearch] = useState('');
  const [loc, setLoc] = useState('All');
  const [typ, setTyp] = useState('All');
  const [stat, setStat] = useState('All');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    if (platformScope) {
      setLoc(platformScope);
    }
  }, [platformScope]);

  useEffect(() => {
    if (!expandId) return;
    setExpanded(expandId);
    onExpandedConsumed?.();
  }, [expandId]);

  const filtered = useMemo(() => {
    let list = [...INSPECTIONS];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((i) =>
        `${i.id} ${i.location} ${i.type} ${i.inspector}`.toLowerCase().includes(q)
      );
    }
    if (loc !== 'All') list = list.filter((i) => i.location === loc);
    if (typ !== 'All') list = list.filter((i) => i.type === typ);
    if (stat !== 'All') {
      const m = { Pass: 'pass', Fail: 'fail', Open: 'open' };
      list = list.filter((i) => i.status === m[stat]);
    }
    list.sort((a, b) => new Date(b.date) - new Date(a.date));
    return list;
  }, [search, loc, typ, stat]);

  const onLocChange = (v) => {
    setLoc(v);
    if (v === 'All') setPlatformScope(null);
    else setPlatformScope(v);
  };

  const selStyle = {
    flex: 1,
    minWidth: 120,
    padding: '10px 12px',
    borderRadius: 8,
    border: `1px solid ${T.border}`,
    fontSize: 13,
    fontFamily: 'inherit',
    background: T.card,
    color: T.text,
  };

  return (
    <div style={{ maxWidth: 1200 }}>
      {platformScope && (
        <div style={{ marginBottom: 12, fontSize: 13, color: T.muted }}>
          Filtered to <strong style={{ color: T.text }}>{platformScope}</strong> from asset context.{' '}
          <button
            type="button"
            onClick={() => {
              setPlatformScope(null);
              setLoc('All');
            }}
            style={{ background: 'none', border: 'none', color: T.blue, cursor: 'pointer', fontWeight: 600, fontFamily: 'inherit', textDecoration: 'underline' }}
          >
            Clear location filter
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        <input
          type="search"
          placeholder="Search by location, type, inspector, or ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: '1 1 240px',
            padding: '10px 12px',
            borderRadius: 8,
            border: `1px solid ${T.border}`,
            fontSize: 14,
            fontFamily: 'inherit',
            background: T.card,
          }}
        />
        <select style={selStyle} value={loc} onChange={(e) => onLocChange(e.target.value)}>
          <option>All</option>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select style={selStyle} value={typ} onChange={(e) => setTyp(e.target.value)}>
          <option>All</option>
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select style={selStyle} value={stat} onChange={(e) => setStat(e.target.value)}>
          <option>All</option>
          <option>Pass</option>
          <option>Fail</option>
          <option>Open</option>
        </select>
      </div>

      <p style={{ fontSize: 12, color: T.muted, margin: '0 0 12px' }}>Sorted by inspection date — newest first</p>

      <div
        style={{
          background: T.card,
          border: `1px solid ${T.border}`,
          borderRadius: 8,
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#fafaf9', borderBottom: `1px solid ${T.border}` }}>
              {['ID', 'Location', 'Type', 'Date', 'Inspector', 'Status', 'Findings'].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: T.muted,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <React.Fragment key={row.id}>
                <tr
                  onClick={() => setExpanded(expanded === row.id ? null : row.id)}
                  style={{
                    borderBottom: `1px solid ${T.border}`,
                    cursor: 'pointer',
                    background: expanded === row.id ? '#fafaf9' : T.card,
                  }}
                >
                  <td style={{ padding: '12px 14px', fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>{row.id}</td>
                  <td style={{ padding: '12px 14px' }}>{row.location}</td>
                  <td style={{ padding: '12px 14px', maxWidth: 220 }}>{row.type}</td>
                  <td style={{ padding: '12px 14px', color: T.muted }}>{formatDate(row.date)}</td>
                  <td style={{ padding: '12px 14px', color: T.muted }}>{row.inspector}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={statusBadgeStyle(row.status)}>
                      {row.status === 'pass' ? 'Pass' : row.status === 'fail' ? 'Fail' : 'Open'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px', fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>
                    {row.findings?.length ?? 0}
                  </td>
                </tr>
                {expanded === row.id && (
                  <tr>
                    <td colSpan={7} style={{ padding: 0, background: '#fafaf9', borderBottom: `1px solid ${T.border}` }}>
                      <div style={{ padding: '18px 20px 22px' }}>
                        {row.id === 'INS-2025-018' && (
                          <div
                            style={{
                              border: `1px solid ${T.amber}`,
                              background: 'rgba(217, 119, 6, 0.08)',
                              borderRadius: 8,
                              padding: '12px 14px',
                              marginBottom: 16,
                              fontSize: 13,
                              color: '#92400e',
                            }}
                          >
                            ⚠ <strong>Documentation gap:</strong> 2023 Structural Grating Inspection Report — required for OSHA response
                          </div>
                        )}
                        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: T.muted, marginBottom: 8 }}>
                          Summary
                        </div>
                        <p style={{ margin: '0 0 18px', fontSize: 14, lineHeight: 1.65, color: T.text }}>{row.summary}</p>
                        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: T.muted, marginBottom: 10 }}>
                          Findings
                        </div>
                        {row.findings && row.findings.length > 0 ? (
                          row.findings.map((f, i) => (
                            <div
                              key={i}
                              style={{
                                border: `1px solid ${T.border}`,
                                borderRadius: 8,
                                padding: 12,
                                marginBottom: 8,
                                background: T.card,
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                                <span style={findingSeverityStyle(f.severity)}>{String(f.severity).toUpperCase()}</span>
                                <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12, color: T.blue }}>{f.osha_ref}</span>
                              </div>
                              <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.5 }}>{f.description}</div>
                            </div>
                          ))
                        ) : (
                          <div
                            style={{
                              border: `1px solid ${T.border}`,
                              borderRadius: 8,
                              padding: 14,
                              fontSize: 13,
                              color: T.green,
                              fontWeight: 600,
                              background: 'rgba(22, 163, 74, 0.06)',
                            }}
                          >
                            No findings recorded
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', color: T.muted, fontSize: 14 }}>
            No inspections match these filters.
          </div>
        )}
      </div>
    </div>
  );
}

const DOCS_ON_FILE = [
  {
    name: 'Contractor Safety Orientation',
    party: 'J. Martinez',
    date: '2025-01-08',
    loc: 'Platform 7',
    status: 'Incomplete',
  },
  {
    name: 'Fire Suppression Certification',
    party: 'Acadian Fire',
    date: '2024-12-01',
    loc: 'Morgan City Terminal',
    status: 'Verified',
  },
  {
    name: 'PSM Process Hazard Analysis',
    party: 'Process Safety Corp',
    date: '2025-01-05',
    loc: 'Fourchon Processing',
    status: 'Under Review',
  },
  {
    name: 'Platform 7 Structural Inspection 2024',
    party: 'Dave Landry',
    date: '2024-12-15',
    loc: '—',
    status: 'Verified',
  },
  {
    name: '2023 Platform 7 Grating Inspection',
    party: '—',
    date: '—',
    loc: 'Platform 7',
    status: 'MISSING',
    missing: true,
  },
];

function DocumentsPage() {
  const [phase, setPhase] = useState('idle');
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const onFile = () => {
    setPhase('loading');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPhase('result'), 2000);
  };

  const addToast = () => {
    setToast('Document added to inspection register.');
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <div style={{ maxWidth: 880 }}>
      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 14px' }}>
          Documents on file
        </h2>
        <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden', background: T.card }}>
          {DOCS_ON_FILE.map((d, i) => (
            <div
              key={d.name}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto auto auto auto',
                gap: 12,
                alignItems: 'center',
                padding: '14px 16px',
                borderBottom: i < DOCS_ON_FILE.length - 1 ? `1px solid ${T.border}` : 'none',
                fontSize: 13,
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{d.name}</div>
                <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>{d.party}</div>
              </div>
              <div style={{ color: T.muted, fontSize: 12 }}>{d.date !== '—' ? formatDate(d.date) : '—'}</div>
              <div style={{ color: T.muted, fontSize: 12 }}>{d.loc}</div>
              <div>
                {d.missing ? (
                  <span style={{ ...statusBadgeStyle('fail'), color: T.red, background: 'rgba(220, 38, 38, 0.12)' }}>MISSING</span>
                ) : (
                  <span style={docStatusPill(d.status)}>{d.status}</span>
                )}
              </div>
              <div style={{ justifySelf: 'end' }}>
                {d.missing && (
                  <button type="button" onClick={onFile} style={btnPrimary()}>
                    Upload Now
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: T.muted, margin: '0 0 14px' }}>
          Upload & extract
        </h2>
        <div
          style={{
            border: `1px dashed ${T.border}`,
            borderRadius: 8,
            padding: '36px 24px',
            textAlign: 'center',
            background: T.card,
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onFile();
          }}
        >
          {phase === 'idle' && (
            <>
              <p style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 600 }}>Drag a document here, or choose a file</p>
              <p style={{ margin: '0 0 16px', fontSize: 13, color: T.muted }}>
                Interface uses on-device parsing to extract inspection fields — no raw file leaves your session in this demo.
              </p>
              <button type="button" onClick={onFile} style={btnPrimary()}>
                Select file
              </button>
            </>
          )}
          {phase === 'loading' && (
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Extracting inspection fields…</div>
              <div style={{ height: 4, background: '#f3f2ef', borderRadius: 999, overflow: 'hidden', maxWidth: 320, margin: '0 auto' }}>
                <div
                  style={{
                    height: '100%',
                    width: '100%',
                    background: T.text,
                    animation: 'doc-load 2s linear forwards',
                  }}
                />
              </div>
            </div>
          )}
          {phase === 'result' && (
            <div style={{ textAlign: 'left', maxWidth: 560, margin: '0 auto' }}>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: T.muted, marginBottom: 12 }}>
                Extracted from document
              </div>
              <div style={{ border: `1px solid ${T.border}`, borderRadius: 8, padding: 16, marginBottom: 14, background: '#fafaf9' }}>
                <ExtractRow k="Type" v="Structural Inspection Report" />
                <ExtractRow k="Location" v="Platform 7" />
                <ExtractRow k="Date" v="March 14, 2023" />
                <ExtractRow k="Inspector" v="Dave Landry" />
                <ExtractRow k="Status" v="Pass" />
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.border}` }}>
                  <div style={{ fontSize: 11, color: T.muted, marginBottom: 4 }}>Summary</div>
                  <div style={{ fontSize: 14, lineHeight: 1.55 }}>
                    Quarterly grating and deck plate inspection. All grating sections within tolerance. No replacement required.
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 11, color: T.muted, marginBottom: 4 }}>Findings</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: T.green }}>None</div>
                </div>
              </div>
              <button type="button" onClick={addToast} style={{ ...btnPrimary(), width: '100%' }}>
                Add to register
              </button>
              <button
                type="button"
                onClick={() => setPhase('idle')}
                style={{ ...btnSecondary(), width: '100%', marginTop: 10 }}
              >
                Upload a different file
              </button>
            </div>
          )}
        </div>
      </section>

      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: 28,
            left: '50%',
            transform: 'translateX(-50%)',
            background: T.card,
            border: `1px solid ${T.border}`,
            boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
            padding: '12px 20px',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            zIndex: 100,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function ExtractRow({ k, v }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8, marginBottom: 8, fontSize: 13 }}>
      <span style={{ color: T.muted }}>{k}</span>
      <span style={{ fontWeight: 500 }}>{v}</span>
    </div>
  );
}

function docStatusPill(s) {
  const base = {
    display: 'inline-block',
    padding: '3px 8px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  };
  if (s === 'Verified') return { ...base, background: 'rgba(22, 163, 74, 0.12)', color: T.green };
  if (s === 'Incomplete') return { ...base, background: 'rgba(220, 38, 38, 0.12)', color: T.red };
  return { ...base, background: 'rgba(217, 119, 6, 0.12)', color: T.amber };
}

function AskInterface() {
  const [messages, setMessages] = useState(() => [
    {
      role: 'assistant',
      text:
        'I\'m Interface — your HSE copilot for Gulf Coast Energy. Ask about documentation gaps, open findings, or inspection status. Everything I reference comes from your current register.',
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const pushAssistant = (text) => {
    setMessages((m) => [...m, { role: 'assistant', text }]);
  };

  const sendText = (raw) => {
    const text = raw.trim();
    if (!text) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const exact = CHAT_RESPONSES[text];
      if (exact) {
        pushAssistant(exact);
        return;
      }
      pushAssistant(
        `I can help with that. Based on Gulf Coast Energy's inspection register, here's what I found — I've logged your question. For line-level detail, open the Inspection Register for raw records, the Situation Room for the OSHA case, or Documents for evidence files.`
      );
    }, 1500);
  };

  const chips = [
    'What documents does OSHA need from me?',
    'Show me all open findings on Platform 7',
    'Which inspections are overdue?',
  ];

  return (
    <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 140px)' }}>
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: 6, marginBottom: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {chips.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => sendText(c)}
              style={{
                padding: '8px 12px',
                borderRadius: 999,
                border: `1px solid ${T.border}`,
                background: T.card,
                fontSize: 12,
                fontFamily: 'inherit',
                cursor: 'pointer',
                color: T.text,
              }}
            >
              {c}
            </button>
          ))}
        </div>

        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 12,
            }}
          >
            {msg.role === 'assistant' && (
              <div style={{ maxWidth: '92%' }}>
                <div
                  style={{
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: T.muted,
                    marginBottom: 4,
                    fontWeight: 600,
                  }}
                >
                  Interface AI
                </div>
                <div
                  style={{
                    border: `1px solid ${T.border}`,
                    borderRadius: 8,
                    padding: '12px 14px',
                    background: T.card,
                    fontSize: 14,
                    lineHeight: 1.55,
                    color: T.text,
                  }}
                >
                  {msg.text}
                </div>
              </div>
            )}
            {msg.role === 'user' && (
              <div
                style={{
                  maxWidth: '85%',
                  background: '#ecebea',
                  borderRadius: 8,
                  padding: '12px 14px',
                  fontSize: 14,
                  lineHeight: 1.55,
                  color: T.text,
                }}
              >
                {msg.text}
              </div>
            )}
          </div>
        ))}

        {typing && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: T.muted, marginBottom: 4, fontWeight: 600 }}>
              Interface AI
            </div>
            <div
              style={{
                border: `1px solid ${T.border}`,
                borderRadius: 8,
                padding: '12px 14px',
                background: T.card,
                fontSize: 13,
                color: T.muted,
                animation: 'chat-typing 1s ease-in-out infinite',
              }}
            >
              Reviewing your register…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendText(input);
        }}
        style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: `1px solid ${T.border}` }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about inspections, OSHA, or documentation…"
          style={{
            flex: 1,
            padding: '12px 14px',
            borderRadius: 8,
            border: `1px solid ${T.border}`,
            fontSize: 14,
            fontFamily: 'inherit',
          }}
        />
        <button type="submit" style={btnPrimary()}>
          Send
        </button>
      </form>
    </div>
  );
}

function btnPrimary() {
  return {
    padding: '10px 16px',
    borderRadius: 8,
    border: 'none',
    background: T.text,
    color: '#fff',
    fontWeight: 600,
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: '"DM Sans", system-ui, sans-serif',
  };
}

function btnSecondary() {
  return {
    padding: '10px 16px',
    borderRadius: 8,
    border: `1px solid ${T.border}`,
    background: T.card,
    color: T.text,
    fontWeight: 600,
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: '"DM Sans", system-ui, sans-serif',
  };
}

function btnSecondaryDark() {
  return {
    padding: '10px 16px',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.25)',
    background: 'transparent',
    color: '#fff',
    fontWeight: 600,
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: '"DM Sans", system-ui, sans-serif',
  };
}
