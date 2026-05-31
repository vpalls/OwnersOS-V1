import React, { useState, useRef, useEffect } from 'react';
import './BankConnect.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const STEPS = ['Credentials', 'MFA Verify', 'Scraping', 'Results'];

export default function BankConnect({ onComplete, onClose }) {
  const [step, setStep] = useState(0);          // 0=creds 1=mfa 2=scraping 3=done
  const [creds, setCreds] = useState({ username: 'owner_demo', password: 'SecurePass123' });
  const [mfaCode, setMfaCode] = useState('00000');
  const [sessionId, setSessionId] = useState(null);
  const [log, setLog] = useState([]);           // live SSE progress lines
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  const addLog = (msg, type = 'info') =>
    setLog(prev => [...prev, { msg, type, ts: new Date().toLocaleTimeString() }]);

  // ── Step 0 → 1: Submit credentials ───────────────────────────────────────
  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    addLog('Submitting credentials to bank portal…');
    try {
      const res = await fetch(`${API}/api/bank/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creds),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setSessionId(data.session_id);
      addLog('Credentials accepted ✓', 'success');
      addLog('MFA code dispatched to registered device', 'info');
      setStep(1);
    } catch (e) {
      setError(e.message);
      addLog(`Error: ${e.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 1 → 2: Submit MFA then SSE stream ────────────────────────────────
  const handleMFA = async () => {
    setLoading(true);
    setError(null);
    addLog(`Submitting MFA code: ${mfaCode}…`);
    try {
      const res = await fetch(`${API}/api/bank/verify-mfa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, mfa_code: mfaCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      addLog('MFA verified — authenticated ✓', 'success');
      setStep(2);
      setLoading(false);
      runScrapeStream();
    } catch (e) {
      setError(e.message);
      addLog(`Error: ${e.message}`, 'error');
      setLoading(false);
    }
  };

  // ── SSE scrape stream ─────────────────────────────────────────────────────
  const runScrapeStream = () => {
    const params = new URLSearchParams({
      username: creds.username,
      password: creds.password,
      mfa_code: mfaCode,
      account_type: 'checking',
    });
    const es = new EventSource(`${API}/api/bank/scrape-stream?${params}`);

    es.addEventListener('progress', e => {
      const d = JSON.parse(e.data);
      addLog(`[Step ${d.step}/${d.total}] ${d.message}`, d.status === 'done' ? 'success' : 'running');
    });

    es.addEventListener('complete', e => {
      const d = JSON.parse(e.data);
      setResult(d.data);
      addLog(`Scrape complete — ${d.data.summary.transaction_count} transactions loaded ✓`, 'success');
      setStep(3);
      es.close();
    });

    es.addEventListener('error', e => {
      try {
        const d = JSON.parse(e.data);
        setError(d.message);
        addLog(`Error: ${d.message}`, 'error');
      } catch {
        addLog('Connection error during scrape', 'error');
      }
      es.close();
    });
  };

  // ── Step 3: Commit to dashboard ───────────────────────────────────────────
  const handleCommit = () => {
    if (onComplete) onComplete(result);
  };

  return (
    <div className="bc-overlay" role="dialog" aria-label="Bank Connect">
      <div className="bc-modal">
        {/* Header */}
        <div className="bc-header">
          <div className="bc-title">
            <i className="ti ti-building-bank" aria-hidden="true" />
            Bank Account Connect
          </div>
          <button className="bc-close" onClick={onClose} aria-label="Close"><i className="ti ti-x" /></button>
        </div>

        {/* Step indicator */}
        <div className="bc-steps">
          {STEPS.map((label, i) => (
            <div key={label} className={`bc-step ${i < step ? 'done' : i === step ? 'active' : ''}`}>
              <div className="bc-step-dot">
                {i < step ? <i className="ti ti-check" aria-hidden="true" /> : i + 1}
              </div>
              <div className="bc-step-label">{label}</div>
              {i < STEPS.length - 1 && <div className="bc-step-line" />}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="bc-content">

          {/* STEP 0 — Credentials */}
          {step === 0 && (
            <div className="bc-form">
              <div className="bc-info-banner">
                <i className="ti ti-info-circle" aria-hidden="true" />
                <span>POC mode: credentials are pre-filled from environment config. MFA code is <strong>00000</strong>.</span>
              </div>
              <label className="bc-label">Bank Username
                <input className="bc-input" value={creds.username}
                  onChange={e => setCreds(p => ({ ...p, username: e.target.value }))} />
              </label>
              <label className="bc-label">Password
                <input className="bc-input" type="password" value={creds.password}
                  onChange={e => setCreds(p => ({ ...p, password: e.target.value }))} />
              </label>
              <label className="bc-label">Account Type
                <select className="bc-input"><option value="checking">Checking Account</option></select>
              </label>
            </div>
          )}

          {/* STEP 1 — MFA */}
          {step === 1 && (
            <div className="bc-form">
              <div className="bc-info-banner success">
                <i className="ti ti-device-mobile" aria-hidden="true" />
                <span>A one-time code has been sent to your registered device. Enter it below.</span>
              </div>
              <label className="bc-label">MFA Code
                <input className="bc-input bc-input--otp" value={mfaCode} maxLength={6}
                  onChange={e => setMfaCode(e.target.value)} placeholder="000000" />
              </label>
              <div className="bc-mfa-hint">POC default: <code>00000</code></div>
            </div>
          )}

          {/* STEP 2 — Live scrape log */}
          {step >= 2 && (
            <div className="bc-log-wrap" ref={logRef}>
              {log.map((entry, i) => (
                <div key={i} className={`bc-log-line ${entry.type}`}>
                  <span className="bc-log-ts">{entry.ts}</span>
                  {entry.type === 'running' && <i className="ti ti-loader bc-spin" aria-hidden="true" />}
                  {entry.type === 'success' && <i className="ti ti-circle-check" aria-hidden="true" />}
                  {entry.type === 'error'   && <i className="ti ti-circle-x" aria-hidden="true" />}
                  {entry.type === 'info'    && <i className="ti ti-info-circle" aria-hidden="true" />}
                  <span>{entry.msg}</span>
                </div>
              ))}
              {step === 2 && <div className="bc-log-line running"><i className="ti ti-loader bc-spin" />Waiting for bank…</div>}
            </div>
          )}

          {/* STEP 3 — Results summary */}
          {step === 3 && result && (
            <div className="bc-results">
              <div className="bc-result-account">
                <i className="ti ti-building-bank" aria-hidden="true" />
                <div>
                  <div className="bc-result-name">{result.account.name}</div>
                  <div className="bc-result-inst">{result.account.institution}</div>
                </div>
                <div className="bc-result-balance">${result.account.current_balance.toLocaleString()}</div>
              </div>
              <div className="bc-result-stats">
                <div className="bc-stat"><span>{result.summary.transaction_count}</span>Transactions</div>
                <div className="bc-stat success"><span>${result.summary.total_credits.toLocaleString()}</span>Total Credits</div>
                <div className="bc-stat danger"><span>${result.summary.total_debits.toLocaleString()}</span>Total Debits</div>
              </div>
              <div className="bc-txn-preview">
                <div className="bc-txn-header">
                  <span>Recent Transactions</span>
                  <span className="bc-txn-count">{result.transactions.length} rows</span>
                </div>
                <div className="bc-txn-list">
                  {result.transactions.slice(0, 8).map(t => (
                    <div key={t.txn_id} className="bc-txn-row">
                      <div className="bc-txn-left">
                        <div className="bc-txn-desc">{t.description.substring(0, 42)}{t.description.length > 42 ? '…' : ''}</div>
                        <div className="bc-txn-meta">{t.date} · <span className={`bc-cat cat-${t.category.replace(/\s+/g, '-').toLowerCase()}`}>{t.category}</span></div>
                      </div>
                      <div className={`bc-txn-amount ${t.type}`}>
                        {t.type === 'credit' ? '+' : '−'}${Math.abs(t.amount).toLocaleString()}
                      </div>
                    </div>
                  ))}
                  {result.transactions.length > 8 && (
                    <div className="bc-txn-more">+{result.transactions.length - 8} more transactions</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bc-error"><i className="ti ti-alert-triangle" /> {error}</div>
          )}
        </div>

        {/* Footer actions */}
        <div className="bc-footer">
          <button className="bc-btn secondary" onClick={onClose}>Cancel</button>
          {step === 0 && <button className="bc-btn primary" onClick={handleConnect} disabled={loading}>{loading ? 'Connecting…' : 'Connect to Bank →'}</button>}
          {step === 1 && <button className="bc-btn primary" onClick={handleMFA} disabled={loading}>{loading ? 'Verifying…' : 'Verify MFA →'}</button>}
          {step === 3 && <button className="bc-btn primary" onClick={handleCommit}>Load to Dashboard ✓</button>}
        </div>
      </div>
    </div>
  );
}
