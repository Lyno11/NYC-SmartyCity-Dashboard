import React from 'react';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <>
      <div className="bg-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      <Dashboard />
    </>
  );
}

export default App;
