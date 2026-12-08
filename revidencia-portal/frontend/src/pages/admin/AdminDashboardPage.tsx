import { FormEvent, useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Article, CollaborationProposal, Role, User } from '../../types/portal';

export function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('revidencia_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Workspace state
  const [tab, setTab] = useState<'articles' | 'new-article' | 'columnists' | 'collaborations'>('articles');
  const [articles, setArticles] = useState<Article[]>([]);
  const [collaborations, setCollaborations] = useState<CollaborationProposal[]>([]);
  const [message, setMessage] = useState('');

  // Editor state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Divulgação Científica');
  const [markdownContent, setMarkdownContent] = useState('');
  const [referencesText, setReferencesText] = useState('');
  const [submitForReview, setSubmitForReview] = useState(true);

  // Novo colunista state (apenas ADMIN)
  const [colName, setColName] = useState('');
  const [colEmail, setColEmail] = useState('');
  const [colPassword, setColPassword] = useState('');
  const [colRole, setColRole] = useState<Role>('COLUMNIST');
  const [colSpecialty, setColSpecialty] = useState('');
  const [colBio, setColBio] = useState('');
  const [colOrcid, setColOrcid] = useState('');

  useEffect(() => {
    if (user) {
      loadWorkspaceData();
    }
  }, [user]);

  async function loadWorkspaceData() {
    try {
      const list = await api.getWorkspaceArticles();
      setArticles(list);
      if (user?.role === 'ADMIN' || user?.role === 'EDITOR') {
        const props = await api.getCollaborations();
        setCollaborations(props);
      }
    } catch {
      handleLogout();
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.login(email, password);
      localStorage.setItem('revidencia_token', res.token);
      localStorage.setItem('revidencia_user', JSON.stringify(res.user));
      setUser(res.user);
    } catch {
      setLoginError('E-mail ou senha incorretos.');
    }
  }

  function handleLogout() {
    localStorage.removeItem('revidencia_token');
    localStorage.removeItem('revidencia_user');
    setUser(null);
  }

  async function handleSaveArticle(e: FormEvent) {
    e.preventDefault();
    try {
      await api.createArticle({ title, category, markdownContent, referencesText, submitForReview });
      setTitle('');
      setMarkdownContent('');
      setReferencesText('');
      setMessage('Texto processado pelo motor Rust e salvo com sucesso!');
      setTab('articles');
      loadWorkspaceData();
    } catch {
      setMessage('Erro ao salvar o texto.');
    }
  }

  async function handlePublish(id: number) {
    await api.changeArticleStatus(id, 'PUBLISHED');
    setMessage('Artigo aprovado e publicado no portal!');
    loadWorkspaceData();
  }

  async function handleCreateColumnist(e: FormEvent) {
    e.preventDefault();
    try {
      await api.createColumnist({
        name: colName,
        email: colEmail,
        password: colPassword,
        role: colRole,
        specialty: colSpecialty,
        bio: colBio,
        orcid: colOrcid,
      });
      setColName('');
      setColEmail('');
      setColPassword('');
      setColSpecialty('');
      setColBio('');
      setColOrcid('');
      setMessage('Novo colunista cadastrado com sucesso!');
    } catch {
      setMessage('Erro ao cadastrar colunista.');
    }
  }

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: 64, maxWidth: 440 }}>
        <div className="card">
          <h2 style={{ marginBottom: 8 }}>Espaço Editorial & Colunistas</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: 20 }}>
            Acesse com suas credenciais institucionais do REVIDENCIA.
          </p>
          {loginError && <p style={{ color: '#b91c1c', marginBottom: 12, fontSize: '0.9rem' }}>{loginError}</p>}
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>E-mail</label>
              <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Senha</label>
              <input type="password" className="form-control" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Entrar</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 40 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <span className="badge">{user.role}</span>
          <h1 style={{ fontSize: '1.6rem', marginTop: 6 }}>Olá, {user.name}</h1>
        </div>
        <button onClick={handleLogout} className="btn">Sair</button>
      </div>

      {message && (
        <div className="card" style={{ background: '#f8fafc', borderColor: 'var(--accent)' }}>
          {message}
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <button className={`btn ${tab === 'articles' ? 'btn-primary' : ''}`} onClick={() => setTab('articles')}>
          Textos & Publicações ({articles.length})
        </button>
        <button className={`btn ${tab === 'new-article' ? 'btn-primary' : ''}`} onClick={() => setTab('new-article')}>
          + Escrever Nova Coluna
        </button>
        {user.role === 'ADMIN' && (
          <button className={`btn ${tab === 'columnists' ? 'btn-primary' : ''}`} onClick={() => setTab('columnists')}>
            Cadastrar Colunista
          </button>
        )}
        {(user.role === 'ADMIN' || user.role === 'EDITOR') && (
          <button className={`btn ${tab === 'collaborations' ? 'btn-primary' : ''}`} onClick={() => setTab('collaborations')}>
            Propostas Colabore ({collaborations.length})
          </button>
        )}
      </div>

      {tab === 'articles' && (
        <div>
          {articles.map((art) => (
            <div key={art.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div>
                <span className="badge">{art.status}</span>
                <h3 style={{ marginTop: 8 }}>{art.title}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                  Autor: {art.author?.name} · {art.wordCount} palavras · {art.readingTimeMinutes} min
                </p>
              </div>
              {(user.role === 'ADMIN' || user.role === 'EDITOR') && art.status !== 'PUBLISHED' && (
                <button className="btn btn-primary" onClick={() => handlePublish(art.id)}>
                  Aprovar e Publicar
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'new-article' && (
        <form onSubmit={handleSaveArticle} className="card">
          <h2 style={{ marginBottom: 16 }}>Nova Coluna Científica (Markdown)</h2>
          <div className="grid-2">
            <div className="form-group">
              <label>Título da Publicação *</label>
              <input className="form-control" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Categoria / Seção *</label>
              <input className="form-control" required value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Conteúdo em Markdown *</label>
            <textarea
              className="form-control"
              rows={12}
              required
              placeholder="# Título da seção&#10;&#10;Escreva sua análise baseada em evidências..."
              value={markdownContent}
              onChange={(e) => setMarkdownContent(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Referências Bibliográficas (APA / ABNT)</label>
            <textarea
              className="form-control"
              rows={3}
              value={referencesText}
              onChange={(e) => setReferencesText(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 400 }}>
              <input
                type="checkbox"
                checked={submitForReview}
                onChange={(e) => setSubmitForReview(e.target.checked)}
              />
              Enviar diretamente para revisão editorial (desmarque para salvar como rascunho)
            </label>
          </div>
          <button type="submit" className="btn btn-primary">Processar & Salvar</button>
        </form>
      )}

      {tab === 'columnists' && user.role === 'ADMIN' && (
        <form onSubmit={handleCreateColumnist} className="card">
          <h2 style={{ marginBottom: 16 }}>Cadastrar Novo Colunista ou Editor</h2>
          <div className="grid-2">
            <div className="form-group">
              <label>Nome Completo *</label>
              <input className="form-control" required value={colName} onChange={(e) => setColName(e.target.value)} />
            </div>
            <div className="form-group">
              <label>E-mail de Acesso *</label>
              <input type="email" className="form-control" required value={colEmail} onChange={(e) => setColEmail(e.target.value)} />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Senha Provisória *</label>
              <input type="password" className="form-control" required value={colPassword} onChange={(e) => setColPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Papel no Portal *</label>
              <select className="form-control" value={colRole} onChange={(e) => setColRole(e.target.value as Role)}>
                <option value="COLUMNIST">Colunista</option>
                <option value="EDITOR">Editor</option>
                <option value="ADMIN">Administrador</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label>Especialidade / Área</label>
              <input className="form-control" value={colSpecialty} onChange={(e) => setColSpecialty(e.target.value)} />
            </div>
            <div className="form-group">
              <label>ORCID</label>
              <input className="form-control" placeholder="0000-0000-0000-0000" value={colOrcid} onChange={(e) => setColOrcid(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Minibiografia</label>
            <textarea className="form-control" rows={3} value={colBio} onChange={(e) => setColBio(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary">Criar Conta</button>
        </form>
      )}

      {tab === 'collaborations' && (
        <div>
          {collaborations.length === 0 ? (
            <div className="card">Nenhuma proposta recebida até o momento.</div>
          ) : (
            collaborations.map((c) => (
              <div key={c.id} className="card">
                <h3>{c.fullName} — <span style={{ fontWeight: 400, fontSize: '0.9rem' }}>{c.institution}</span></h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>
                  {c.email} · Área: {c.areaOfExpertise}
                </p>
                <p>{c.proposalSummary}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
