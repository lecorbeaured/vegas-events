import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/concerts" element={<HomePage defaultGenre="concerts" />} />
        <Route path="/sports" element={<HomePage defaultGenre="sports" />} />
        <Route path="/theater" element={<HomePage defaultGenre="theater" />} />
        <Route path="/comedy" element={<HomePage defaultGenre="comedy" />} />
      </Routes>
    </BrowserRouter>
  );
}
