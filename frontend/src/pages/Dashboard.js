import React, { useEffect, useState } from 'react';
import Topbar from '../components/Topbar/Topbar';
import KPICards from '../components/KPICards/KPICards';
import BusinessPanel from '../components/BusinessPanel/BusinessPanel';
import PersonalPanel from '../components/PersonalPanel/PersonalPanel';
import BankTransactionsPanel from '../components/BankConnect/BankTransactionsPanel';
import AIAssistant from '../components/AIAssistant/AIAssistant';
import { fetchKPIs, fetchReceivables, fetchPayables, fetchPLSummary, fetchPersonal } from '../services/api';
import './Dashboard.css';

export default function Dashboard({ bankData }) {
  const [period, setPeriod] = useState('Pay Period');
  const [showAI, setShowAI] = useState(false);
  const [kpis, setKpis] = useState(null);
  const [receivables, setReceivables] = useState(null);
  const [payables, setPayables] = useState(null);
  const [pl, setPl] = useState(null);
  const [personal, setPersonal] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([fetchKPIs(), fetchReceivables(), fetchPayables(), fetchPLSummary(), fetchPersonal()])
      .then(([k, r, p, pl, pe]) => {
        setKpis(k.data.kpis);
        setReceivables(r.data);
        setPayables(p.data);
        setPl(pl.data);
        setPersonal(pe.data);
      })
      .catch(() => setError('Could not reach the API. Is the backend running?'));
  }, []);

  // If bank data was scraped, override the balance KPI
  const liveKpis = bankData
    ? { ...kpis, bank_balance: bankData.account.current_balance }
    : kpis;

  const hasShortfall = liveKpis && liveKpis.bank_balance < liveKpis.payroll_due_amount;

  return (
    <div className="dashboard-layout">
      <Topbar
        period={period}
        onPeriodChange={setPeriod}
        hasShortfall={hasShortfall}
        onAIClick={() => setShowAI(true)}
      />

      <div className="dashboard-content">
        {error && <div className="error-banner"><i className="ti ti-wifi-off" /> {error}</div>}

        {bankData && (
          <div className="bank-sync-banner">
            <i className="ti ti-circle-check" aria-hidden="true" />
            Bank transactions synced — {bankData.account.name} · {bankData.summary.transaction_count} transactions ·
            Balance: <strong>${bankData.account.current_balance.toLocaleString()}</strong>
            <span className="sync-time">Scraped {new Date(bankData.scraped_at).toLocaleTimeString()}</span>
          </div>
        )}

        <KPICards kpis={liveKpis} />

        <div className="panels-row">
          <BusinessPanel
            receivables={receivables}
            payables={payables}
            pl={pl}
            timeline={receivables?.timeline}
          />
          <PersonalPanel personal={personal} />
        </div>

        {bankData && (
          <BankTransactionsPanel transactions={bankData.transactions} summary={bankData.summary} />
        )}
      </div>

      {showAI && <AIAssistant onClose={() => setShowAI(false)} />}
    </div>
  );
}
