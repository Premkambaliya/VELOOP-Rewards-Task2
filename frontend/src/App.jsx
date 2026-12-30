import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GiveawayProvider } from './context/GiveawayContext';
import DemoStateSwitcher from './components/DemoStateSwitcher/DemoStateSwitcher';
import GiveawayPage from './pages/Giveaway/GiveawayPage';
import GiveawayDetailsPage from './pages/GiveawayDetails/GiveawayDetailsPage';
import LoginPage from './pages/LoginPlaceholder/LoginPage';

export default function App() {
  return (
    <GiveawayProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GiveawayPage />} />
          <Route path="/giveaway/:slug" element={<GiveawayDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<GiveawayPage />} />
        </Routes>
        <DemoStateSwitcher />
      </BrowserRouter>
    </GiveawayProvider>
  );
}
