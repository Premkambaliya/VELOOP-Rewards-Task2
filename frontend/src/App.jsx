import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { GiveawayProvider } from './context/GiveawayContext';
import DemoStateSwitcher from './components/DemoStateSwitcher/DemoStateSwitcher';
import GiveawayPage from './pages/Giveaway/GiveawayPage';
import GiveawayDetailsStub from './pages/GiveawayDetails/GiveawayDetailsStub';

export default function App() {
  return (
    <GiveawayProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GiveawayPage />} />
          <Route path="/giveaway/:slug" element={<GiveawayDetailsStub />} />
          <Route path="*" element={<GiveawayPage />} />
        </Routes>
        <DemoStateSwitcher />
      </BrowserRouter>
    </GiveawayProvider>
  );
}
