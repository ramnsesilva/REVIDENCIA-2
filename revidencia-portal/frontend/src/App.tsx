import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/public/HomePage';
import { ArticleDetailPage } from './pages/public/ArticleDetailPage';
import { AboutPage } from './pages/public/AboutPage';
import { ColumnistsPage } from './pages/public/ColumnistsPage';
import { CollaboratePage } from './pages/public/CollaboratePage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

export function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/artigo/:slug" element={<ArticleDetailPage />} />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="/colunistas" element={<ColumnistsPage />} />
          <Route path="/colabore" element={<CollaboratePage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">
          ::REVIDENCIA:: — Divulgação Científica & Prática Baseada em Evidências
        </div>
      </footer>
    </BrowserRouter>
  );
}
