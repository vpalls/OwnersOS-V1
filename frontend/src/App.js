import React, { useState } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard';
import BankConnect from './components/BankConnect/BankConnect';
import './styles/app.css';

export default function App() {
  const [showBankConnect, setShowBankConnect] = useState(false);
  const [bankData, setBankData] = useState(null);

  const handleBankComplete = (data) => {
    setBankData(data);
    setShowBankConnect(false);
  };

  return (
    <div className="app-shell">
      <Sidebar onBankConnect={() => setShowBankConnect(true)} />
      <Dashboard bankData={bankData} />
      {showBankConnect && (
        <BankConnect
          onComplete={handleBankComplete}
          onClose={() => setShowBankConnect(false)}
        />
      )}
    </div>
  );
}
