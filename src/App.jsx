import { Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import About from './pages/About';
import Programs from './pages/Programs';
import ProgramDetail from './pages/ProgramDetail';
import GetInvolved from './pages/GetInvolved';
import LegalAdvocacy from './pages/LegalAdvocacy';
import News from './pages/News';
import Tools from './pages/Tools';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/programs" element={<Programs />} />
      <Route path="/programs/:slug" element={<ProgramDetail />} />
      <Route path="/legal-advocacy" element={<LegalAdvocacy />} />
      <Route path="/about" element={<About />} />
      <Route path="/news" element={<News />} />
      <Route path="/get-involved" element={<GetInvolved />} />
      <Route path="/tools" element={<Tools />} />
      </Routes>
    </>
  );
}
