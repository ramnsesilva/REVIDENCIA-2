import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { Article } from '../../types/portal';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    api.getArticleBySlug(slug)
      .then(setArticle)
      .catch(() => setError('Publicação não encontrada ou ainda em revisão editorial.'));
  }, [slug]);

  if (error) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <div className="card">{error}</div>
        <Link to="/">← Voltar para divulgações</Link>
      </div>
    );
  }

  if (!article) {
    return <div className="container" style={{ paddingTop: 48 }}>Carregando artigo...</div>;
  }

  return (
    <div className="container" style={{ paddingTop: 40, maxWidth: 780 }}>
      <Link to="/" style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>← Voltar para Divulgações</Link>
      <header style={{ margin: '24px 0 32px', borderBottom: '1px solid var(--border)', paddingBottom: 24 }}>
        <span className="badge">{article.category}</span>
        <h1 style={{ fontSize: '2rem', marginTop: 12, marginBottom: 12 }}>{article.title}</h1>
        <p style={{ fontSize: '0.92rem', color: 'var(--muted)' }}>
          Por <strong>{article.author.name}</strong> ({article.author.specialty}) · {article.readingTimeMinutes} min de leitura
        </p>
      </header>

      <div
        className="article-body"
        dangerouslySetInnerHTML={{ __html: article.sanitizedHtml }}
      />

      {article.referencesText && (
        <section className="card" style={{ marginTop: 40, background: '#f8fafc' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Referências Científicas</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)', whiteSpace: 'pre-line' }}>
            {article.referencesText}
          </p>
        </section>
      )}
    </div>
  );
}
