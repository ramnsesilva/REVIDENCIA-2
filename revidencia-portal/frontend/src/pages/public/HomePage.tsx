import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Article } from '../../types/portal';

const ANNOUNCEMENTS = [
  {
    tag: 'CHAMADA EDITORIAL',
    title: 'Submissão contínua de ensaios e sínteses de evidências',
    description: 'Pesquisadores e clínicos podem enviar propostas de colunas na aba Colabore.',
    link: '/colabore',
  },
  {
    tag: 'EVENTO CIENTÍFICO',
    title: 'V Congresso Brasileiro de Psicologia Baseada em Evidências',
    description: 'Acompanhe as atualizações sobre mesas, simpósios e avaliação de trabalhos.',
    link: '/sobre',
  },
  {
    tag: 'DIRETRIZES',
    title: 'Critérios de transparência e rigor metodológico',
    description: 'Conheça os padrões editoriais adotados pela equipe do portal REVIDENCIA.',
    link: '/sobre',
  },
  {
    tag: 'COLUNISTAS',
    title: 'Conheça o corpo editorial e os autores convidados',
    description: 'Perfis acadêmicos, áreas de pesquisa e publicações recentes.',
    link: '/colunistas',
  },
];

export function HomePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    api.getArticles()
      .then(setArticles)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const featuredArticles = articles.slice(0, Math.min(4, articles.length));

  useEffect(() => {
    if (featuredArticles.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredArticles.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featuredArticles.length]);

  const nextSlide = () => {
    if (featuredArticles.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % featuredArticles.length);
  };

  const prevSlide = () => {
    if (featuredArticles.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + featuredArticles.length) % featuredArticles.length);
  };

  return (
    <main className="container page-content">
      {/* Cabeçalho Institucional + Carrossel de Destaques */}
      <section className="hero-carousel-wrapper">
        <div className="hero-header-compact">
          <span className="eyebrow">DIVULGAÇÃO CIENTÍFICA & PRÁTICA BASEADA EM EVIDÊNCIAS</span>
          <h1>Ciência acessível, crítica e rigorosa.</h1>
        </div>

        {!loading && !error && featuredArticles.length > 0 && (
          <div className="carousel-box">
            {featuredArticles.map((article, index) => (
              <div
                key={article.id}
                className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
              >
                <div className="carousel-content">
                  <div className="card-meta">
                    <span className="badge">{article.category || 'Destaque'}</span>
                    <span>{article.readingTimeMinutes} min de leitura</span>
                  </div>
                  <h2>
                    <Link to={`/artigo/${article.slug}`}>{article.title}</Link>
                  </h2>
                  <p>{article.excerpt}</p>
                  <div className="carousel-footer">
                    <span className="author-line">Por {article.author?.name || 'Equipe Editorial'}</span>
                    <Link to={`/artigo/${article.slug}`} className="btn-primary btn-sm">
                      Ler artigo completo
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {featuredArticles.length > 1 && (
              <div className="carousel-controls">
                <button type="button" onClick={prevSlide} aria-label="Anterior" className="carousel-arrow">
                  ‹
                </button>
                <div className="carousel-dots">
                  {featuredArticles.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      className={`carousel-dot ${idx === currentSlide ? 'active' : ''}`}
                      onClick={() => setCurrentSlide(idx)}
                    />
                  ))}
                </div>
                <button type="button" onClick={nextSlide} aria-label="Próximo" className="carousel-arrow">
                  ›
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {loading && <p className="muted">Carregando publicações...</p>}
      {error && <p className="error-box">{error}</p>}

      {/* Vitrine Principal (Esquerda) + Fila Infinita de Anúncios Subindo (Direita) */}
      {!loading && !error && (
        <div className="portal-main-layout">
          <section className="articles-column">
            <div className="section-heading">
              <h2>Últimas Publicações</h2>
            </div>

            {articles.length === 0 ? (
              <p className="muted">Nenhum artigo publicado até o momento.</p>
            ) : (
              <div className="articles-grid">
                {articles.map((article) => (
                  <article key={article.id} className="article-card">
                    <div className="card-meta">
                      <span className="badge">{article.category || 'Artigo'}</span>
                      <span>{article.readingTimeMinutes} min de leitura</span>
                    </div>
                    <h3>
                      <Link to={`/artigo/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <p>{article.excerpt}</p>
                    <footer className="card-footer">
                      <span>Por {article.author?.name || 'Equipe Editorial'}</span>
                      <Link to={`/artigo/${article.slug}`} className="read-more">
                        Ler artigo →
                      </Link>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </section>

          <aside className="ticker-sidebar" aria-label="Mural de avisos e chamadas">
            <div className="ticker-header">
              <span className="ticker-dot" />
              <h3>Mural & Chamadas</h3>
            </div>
            <div className="ticker-viewport">
              <div className="ticker-track">
                {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((item, index) => (
                  <Link key={index} to={item.link} className="ticker-card">
                    <span className="ticker-tag">{item.tag}</span>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}