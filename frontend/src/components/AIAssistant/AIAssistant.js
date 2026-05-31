import React, { useState } from 'react';
import './AIAssistant.css';

const PRESETS = [
  {
    id: 'health',
    label: 'Business Health Report',
    icon: 'ti-heart-rate-monitor',
    prompt:
      'Show my business health report using the Business Financial & Personal Financials snapshot. Suggest a good-looking Small Business report that gives the health of the Business with 3 suggestions.',
  },
  {
    id: 'cashflow',
    label: 'Cash Flow Forecast',
    icon: 'ti-cash-banknote',
    prompt:
      'Analyze my cash flow and identify potential shortfalls in the next 30 days based on my AR, payables, and payroll obligations.',
  },
  {
    id: 'payroll',
    label: 'Payroll vs Revenue',
    icon: 'ti-users-group',
    prompt:
      'Compare my business revenue vs payroll obligations and provide 3 optimization tips to improve my payroll-to-revenue ratio.',
  },
  {
    id: 'wealth',
    label: 'Personal Wealth Check',
    icon: 'ti-trending-up',
    prompt:
      'Generate a personal wealth vs business liability assessment and suggest how to balance owner draw with business reinvestment.',
  },
];

const MOCK_REPORTS = {
  health: {
    title: 'Business Health Report',
    healthScore: 72,
    healthLabel: 'Good',
    generatedAt: 'May 15, 2026  ·  9:31 AM',
    businessSnapshot: [
      { label: 'Period Revenue', value: '$185,400', trend: 'up' },
      { label: 'AR Outstanding', value: '$42,200', trend: 'warn' },
      { label: 'Payroll Obligation', value: '$47,100', trend: 'neutral' },
      { label: 'Cash Balance', value: '$124,800', trend: 'up' },
    ],
    personalSnapshot: [
      { label: 'Monthly Take-Home', value: '$8,500', trend: 'up' },
      { label: 'Fixed Expenses', value: '$4,200', trend: 'neutral' },
      { label: 'Savings Rate', value: '29%', trend: 'up' },
      { label: 'Emergency Fund', value: '2.1 mo', trend: 'warn' },
    ],
    suggestions: [
      {
        icon: 'ti-clock-dollar',
        title: 'Accelerate AR Collections',
        body: '$42,200 in receivables aging past 15 days. Automated payment reminders could recover 60–70% within 7 days, boosting bridge capacity by ~$25K.',
        impact: 'High',
        effort: 'Low',
        color: 'green',
      },
      {
        icon: 'ti-shield-dollar',
        title: 'Build a 60-Day Payroll Reserve',
        body: 'Your cash covers only ~1.5 payroll cycles. A dedicated $94,200 reserve (2× payroll) in a HYSA eliminates shortfall risk during slow billing months.',
        impact: 'High',
        effort: 'Medium',
        color: 'blue',
      },
      {
        icon: 'ti-calendar-stats',
        title: 'Sync Owner Draw to Client Payments',
        body: 'Aligning draws to client payment windows (days 5–8 post-pay-period) reduces overdraft risk and smooths personal cash flow predictability.',
        impact: 'Medium',
        effort: 'Low',
        color: 'purple',
      },
    ],
  },
  cashflow: {
    title: 'Cash Flow Forecast',
    healthScore: 65,
    healthLabel: 'Watch',
    generatedAt: 'May 15, 2026  ·  9:31 AM',
    businessSnapshot: [
      { label: 'Cash In (30-day)', value: '$98,200', trend: 'up' },
      { label: 'Cash Out (30-day)', value: '$87,400', trend: 'warn' },
      { label: 'Net Position', value: '+$10,800', trend: 'up' },
      { label: 'Shortfall Risk', value: 'Day 22', trend: 'warn' },
    ],
    personalSnapshot: [
      { label: 'Owner Draw Due', value: '$6,000', trend: 'neutral' },
      { label: 'Personal Bills', value: '$4,200', trend: 'neutral' },
      { label: 'Buffer', value: '$2,300', trend: 'warn' },
      { label: 'Next Pay Window', value: 'Jun 1', trend: 'neutral' },
    ],
    suggestions: [
      {
        icon: 'ti-calendar-dollar',
        title: 'Invoice TechCorp Immediately',
        body: 'TechCorp Inc. has $18,400 pending delivery confirmation. Sending the invoice today triggers a 5–7 day payment window that covers the Day 22 shortfall.',
        impact: 'High',
        effort: 'Low',
        color: 'green',
      },
      {
        icon: 'ti-arrows-exchange',
        title: 'Defer Non-Critical Vendor Payments',
        body: 'Two vendor payments totaling $12,600 can be deferred to the next pay period without penalty. This extends your positive cash position to Day 28.',
        impact: 'Medium',
        effort: 'Low',
        color: 'blue',
      },
      {
        icon: 'ti-credit-card',
        title: 'Set Up a Business Line of Credit',
        body: 'A $50K revolving LOC at your current revenue level is achievable. This eliminates short-window stress and acts as a safety net without changing operations.',
        impact: 'High',
        effort: 'High',
        color: 'purple',
      },
    ],
  },
  payroll: {
    title: 'Payroll vs Revenue Analysis',
    healthScore: 79,
    healthLabel: 'Good',
    generatedAt: 'May 15, 2026  ·  9:31 AM',
    businessSnapshot: [
      { label: 'Gross Revenue', value: '$185,400', trend: 'up' },
      { label: 'Total Payroll', value: '$47,100', trend: 'neutral' },
      { label: 'Payroll Ratio', value: '25.4%', trend: 'up' },
      { label: 'Industry Avg', value: '30–35%', trend: 'neutral' },
    ],
    personalSnapshot: [
      { label: 'Owner Draw', value: '$12,000', trend: 'neutral' },
      { label: 'Draw as % Rev', value: '6.5%', trend: 'up' },
      { label: 'Total Comp', value: '$59,100', trend: 'neutral' },
      { label: 'Comp Ratio', value: '31.9%', trend: 'up' },
    ],
    suggestions: [
      {
        icon: 'ti-user-dollar',
        title: 'Your Payroll Ratio is Below Industry Norm',
        body: 'At 25.4%, your payroll-to-revenue ratio is 5–10 pts below industry average — a strong efficiency signal. Protect this by tying new hires to revenue milestones.',
        impact: 'High',
        effort: 'Low',
        color: 'green',
      },
      {
        icon: 'ti-chart-pie',
        title: 'Consider a Profit-Share Incentive',
        body: 'A variable bonus pool of 3–5% of quarterly gross (vs. fixed raises) keeps base payroll lean while rewarding performance and retaining key staff.',
        impact: 'Medium',
        effort: 'Medium',
        color: 'blue',
      },
      {
        icon: 'ti-receipt-dollar',
        title: 'Reclassify W2 Roles to Contractor Where Appropriate',
        body: 'Two roles may qualify for 1099 classification under IRS guidelines, saving ~15% in payroll tax per role. Consult your CPA before reclassifying.',
        impact: 'Medium',
        effort: 'High',
        color: 'purple',
      },
    ],
  },
  wealth: {
    title: 'Personal Wealth Assessment',
    healthScore: 61,
    healthLabel: 'Fair',
    generatedAt: 'May 15, 2026  ·  9:31 AM',
    businessSnapshot: [
      { label: 'Business Equity Est.', value: '$340,000', trend: 'up' },
      { label: 'Total Business Debt', value: '$0', trend: 'up' },
      { label: 'Monthly Free Cash', value: '$10,800', trend: 'up' },
      { label: 'Business Retained', value: '$124,800', trend: 'neutral' },
    ],
    personalSnapshot: [
      { label: 'Personal Net Worth', value: '$218,400', trend: 'up' },
      { label: 'Investment Assets', value: '$84,200', trend: 'up' },
      { label: 'Emergency Fund', value: '2.1 mo', trend: 'warn' },
      { label: 'Retirement Contrib.', value: '$0 / mo', trend: 'warn' },
    ],
    suggestions: [
      {
        icon: 'ti-piggy-bank',
        title: 'Start a SEP-IRA Immediately',
        body: 'As a self-employed owner, a SEP-IRA lets you contribute up to 25% of net self-employment income (~$30K/yr). This reduces taxable income and builds retirement wealth at the same time.',
        impact: 'High',
        effort: 'Low',
        color: 'green',
      },
      {
        icon: 'ti-emergency-bed',
        title: 'Extend Emergency Fund to 6 Months',
        body: 'Your current 2.1-month buffer is below the 6-month target for business owners. Redirect $1,500/mo from discretionary spending to a dedicated HYSA for 6 months.',
        impact: 'High',
        effort: 'Medium',
        color: 'blue',
      },
      {
        icon: 'ti-arrows-split-2',
        title: 'Separate Personal & Business Wealth Strategy',
        body: 'Build a formal annual transfer plan: retain 20% of net business income for growth, distribute 80% as owner draw on a set schedule to reduce overlap and tax complexity.',
        impact: 'Medium',
        effort: 'Low',
        color: 'purple',
      },
    ],
  },
};

const scoreColor = (score) => {
  if (score >= 75) return '#059669';
  if (score >= 55) return '#D97706';
  return '#DC2626';
};

const trendMeta = (trend) => {
  if (trend === 'up') return { icon: 'ti-trending-up', cls: 'trend-up' };
  if (trend === 'warn') return { icon: 'ti-alert-circle', cls: 'trend-warn' };
  return { icon: 'ti-minus', cls: 'trend-neutral' };
};

export default function AIAssistant({ onClose }) {
  const [selected, setSelected] = useState(PRESETS[0]);
  const [query, setQuery] = useState(PRESETS[0].prompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState(null);

  const handlePreset = (preset) => {
    setSelected(preset);
    setQuery(preset.prompt);
    setReport(null);
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setReport(null);
    setTimeout(() => {
      setIsGenerating(false);
      setReport(MOCK_REPORTS[selected.id] || MOCK_REPORTS.health);
    }, 2400);
  };

  const overlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="ai-overlay" onClick={overlayClick}>
      <div className="ai-modal">

        {/* ── Header ── */}
        <div className="ai-modal-header">
          <div className="ai-header-brand">
            <div className="ai-header-orb">
              <i className="ti ti-sparkles" />
            </div>
            <div>
              <div className="ai-header-title">OwnerOS AI Assistant</div>
              <div className="ai-header-sub">Powered by GenAI · MCP-ready (POC mockup)</div>
            </div>
          </div>
          <button className="ai-close-btn" onClick={onClose} aria-label="Close">
            <i className="ti ti-x" />
          </button>
        </div>

        <div className="ai-modal-body">

          {/* ── Preset Query Chips ── */}
          <div className="ai-section-label">Quick Queries</div>
          <div className="ai-presets">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                className={`ai-preset-chip ${selected.id === p.id ? 'active' : ''}`}
                onClick={() => handlePreset(p)}
              >
                <i className={`ti ${p.icon}`} />
                {p.label}
              </button>
            ))}
          </div>

          {/* ── Prompt Textarea ── */}
          <div className="ai-section-label" style={{ marginTop: 16 }}>Prompt</div>
          <textarea
            className="ai-textarea"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={4}
            placeholder="Ask anything about your business or personal finances…"
          />

          <button
            className="ai-generate-btn"
            onClick={handleGenerate}
            disabled={isGenerating || !query.trim()}
          >
            {isGenerating ? (
              <>
                <span className="ai-spin-ring" />
                Generating Report…
              </>
            ) : (
              <>
                <i className="ti ti-sparkles" />
                Generate Report
              </>
            )}
          </button>

          {/* ── Generating Skeleton ── */}
          {isGenerating && (
            <div className="ai-skeleton-wrap">
              <div className="ai-skeleton ai-sk-score" />
              <div className="ai-sk-row">
                <div className="ai-skeleton ai-sk-card" />
                <div className="ai-skeleton ai-sk-card" />
              </div>
              <div className="ai-skeleton ai-sk-sug" />
              <div className="ai-skeleton ai-sk-sug" />
              <div className="ai-skeleton ai-sk-sug" />
            </div>
          )}

          {/* ── Report Output ── */}
          {report && !isGenerating && (
            <div className="ai-report">

              {/* Report header */}
              <div className="ai-report-header">
                <div className="ai-report-title">
                  <i className="ti ti-report-analytics" />
                  {report.title}
                </div>
                <div className="ai-report-meta">
                  <i className="ti ti-clock" />
                  {report.generatedAt} · Sample data only
                </div>
              </div>

              {/* Health score */}
              <div className="ai-score-band">
                <div
                  className="ai-score-ring"
                  style={{ '--sc': scoreColor(report.healthScore) }}
                >
                  <svg viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="26" className="ai-ring-bg" />
                    <circle
                      cx="32" cy="32" r="26"
                      className="ai-ring-fill"
                      strokeDasharray={`${(report.healthScore / 100) * 163.4} 163.4`}
                      style={{ stroke: scoreColor(report.healthScore) }}
                    />
                  </svg>
                  <div className="ai-score-inner">
                    <span className="ai-score-num">{report.healthScore}</span>
                    <span className="ai-score-denom">/100</span>
                  </div>
                </div>
                <div className="ai-score-right">
                  <div className="ai-score-status" style={{ color: scoreColor(report.healthScore) }}>
                    {report.healthLabel}
                  </div>
                  <div className="ai-score-desc">
                    Based on cash position, AR velocity, payroll coverage &amp; personal buffer
                  </div>
                  <div className="ai-score-bar-wrap">
                    <div
                      className="ai-score-bar-fill"
                      style={{ width: `${report.healthScore}%`, background: scoreColor(report.healthScore) }}
                    />
                  </div>
                </div>
              </div>

              {/* Snapshots */}
              <div className="ai-snapshots">
                <div className="ai-snap-card">
                  <div className="ai-snap-title">
                    <i className="ti ti-building-store" /> Business Snapshot
                  </div>
                  {report.businessSnapshot.map((item) => {
                    const { icon, cls } = trendMeta(item.trend);
                    return (
                      <div key={item.label} className="ai-snap-row">
                        <span className="ai-snap-label">{item.label}</span>
                        <span className={`ai-snap-value ${cls}`}>
                          <i className={`ti ${icon}`} />
                          {item.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="ai-snap-card">
                  <div className="ai-snap-title">
                    <i className="ti ti-user-circle" /> Personal Snapshot
                  </div>
                  {report.personalSnapshot.map((item) => {
                    const { icon, cls } = trendMeta(item.trend);
                    return (
                      <div key={item.label} className="ai-snap-row">
                        <span className="ai-snap-label">{item.label}</span>
                        <span className={`ai-snap-value ${cls}`}>
                          <i className={`ti ${icon}`} />
                          {item.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Suggestions */}
              <div className="ai-sugs-label">
                <i className="ti ti-bulb" /> AI Suggestions
              </div>
              <div className="ai-suggestions">
                {report.suggestions.map((s, i) => (
                  <div key={i} className={`ai-sug-card sug-${s.color}`}>
                    <div className="ai-sug-top">
                      <div className={`ai-sug-icon-wrap sug-icon-${s.color}`}>
                        <i className={`ti ${s.icon}`} />
                      </div>
                      <div className="ai-sug-meta">
                        <div className="ai-sug-title">{s.title}</div>
                        <div className="ai-sug-badges">
                          <span className={`ai-badge impact-${s.impact.toLowerCase()}`}>
                            {s.impact} Impact
                          </span>
                          <span className="ai-badge effort">{s.effort} Effort</span>
                        </div>
                      </div>
                      <div className="ai-sug-num">#{i + 1}</div>
                    </div>
                    <p className="ai-sug-body">{s.body}</p>
                  </div>
                ))}
              </div>

              <div className="ai-disclaimer">
                <i className="ti ti-info-circle" />
                POC mockup · Sample data only · GenAI responses will be powered by MCP APIs in Phase 2
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
