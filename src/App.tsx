import { useState } from 'react';
import CalendarPage from './pages/Calendar';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import ListPage from './pages/List';

import Gnb from './components/Gnb';

export default function App() {
  const [route, setRoute] = useState<'home' | 'dashboard' | 'add' | 'list' | 'calendar'>('home');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [openTrades, setOpenTrades] = useState(true);

  function navigate(r: typeof route) {
    setRoute(r);
    setOpenDrawer(false);
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>TradeLog</h1>
        <Gnb
          activeId={route}
          items={[
            { id: 'home', label: 'Home', onClick: () => navigate('home') },
            { id: 'dashboard', label: 'Dashboard', onClick: () => navigate('dashboard') },
            { id: 'calendar', label: 'Calendar', onClick: () => navigate('calendar') },
            { id: 'list', label: 'List', onClick: () => navigate('list') },
          ]}
        />
      </header>

      <div className="app__container">
        {route === 'home' && <Home onNavigate={navigate} />}
        {route === 'dashboard' && <Dashboard />}
        {route === 'list' && <ListPage />}
        {route === 'calendar' && <CalendarPage />}
      </div>
    </div>
  );
}
