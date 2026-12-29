import { BrowserRouter, Route, Routes } from 'react-router-dom';
import GiveawayPage from './pages/Giveaway/GiveawayPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<GiveawayPage />} />
        <Route path="*" element={<GiveawayPage />} />
      </Routes>
    </BrowserRouter>
  );
}
