import { useState, useCallback } from 'react';
import Dashboard from './pages/Dashboard';
import SearchByType from './pages/SearchByType';
import SearchByCanopy from './pages/SearchByCanopy';
import SearchByPerson from './pages/SearchByPerson';
import ParachuteDetail from './pages/ParachuteDetail';
import History from './pages/History';
import Admin from './pages/Admin';

export type Page =
  | 'dashboard'
  | 'search-type'
  | 'search-canopy'
  | 'search-person'
  | 'detail'
  | 'history'
  | 'admin';

interface NavState {
  page: Page;
  params: Record<string, string>;
}

export default function App() {
  const [navState, setNavState] = useState<NavState>({ page: 'dashboard', params: {} });

  const navigate = useCallback((page: Page, params: Record<string, string> = {}) => {
    setNavState({ page, params });
    window.scrollTo(0, 0);
  }, []);

  const { page, params } = navState;

  return (
    <div className="font-sans antialiased">
      {page === 'dashboard' && <Dashboard navigate={navigate} />}
      {page === 'search-type' && <SearchByType navigate={navigate} params={params} />}
      {page === 'search-canopy' && <SearchByCanopy navigate={navigate} />}
      {page === 'search-person' && <SearchByPerson navigate={navigate} />}
      {page === 'detail' && <ParachuteDetail navigate={navigate} params={params} />}
      {page === 'history' && <History navigate={navigate} params={params} />}
      {page === 'admin' && <Admin navigate={navigate} />}
    </div>
  );
}
