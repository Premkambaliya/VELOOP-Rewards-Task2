import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GiveawayProvider } from './context/GiveawayContext';
import DemoStateSwitcher from './components/DemoStateSwitcher/DemoStateSwitcher';
import GiveawayLoader from './components/GiveawayLoader/GiveawayLoader';
import GiveawayPage from './pages/Giveaway/GiveawayPage';

const GiveawayDetailsPage = lazy(() => import('./pages/GiveawayDetails/GiveawayDetailsPage'));
const LoginPage = lazy(() => import('./pages/LoginPlaceholder/LoginPage'));

export default function App() {
  return (
    <GiveawayProvider>
      <BrowserRouter>
        <Suspense fallback={<GiveawayLoader />}>
          <Routes>
            <Route path="/" element={<GiveawayPage />} />
            <Route path="/giveaway/:slug" element={<GiveawayDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<GiveawayPage />} />
          </Routes>
        </Suspense>
        <DemoStateSwitcher />
      </BrowserRouter>
    </GiveawayProvider>
  );
}
