import { Article, ArticleStatus, CollaborationProposal, Role, User } from '../types/portal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('revidencia_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const api = {
  // Público
  async getArticles(query = ''): Promise<Article[]> {
    const url = query ? `${API_URL}/articles?q=${encodeURIComponent(query)}` : `${API_URL}/articles`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro ao carregar divulgações');
    return res.json();
  },

  async getArticleBySlug(slug: string): Promise<Article> {
    const res = await fetch(`${API_URL}/articles/${slug}`);
    if (!res.ok) throw new Error('Artigo não encontrado');
    return res.json();
  },

  async getColumnists(): Promise<User[]> {
    const res = await fetch(`${API_URL}/columnists`);
    if (!res.ok) throw new Error('Erro ao carregar colunistas');
    return res.json();
  },

  async submitCollaboration(data: CollaborationProposal): Promise<{ message: string }> {
    const res = await fetch(`${API_URL}/collaborate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Falha ao enviar proposta');
    return res.json();
  },

  // Autenticação
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error('Credenciais inválidas');
    return res.json();
  },

  // Área Restrita (Admin & Colunistas)
  async getWorkspaceArticles(): Promise<Article[]> {
    const res = await fetch(`${API_URL}/admin/articles`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Acesso não autorizado');
    return res.json();
  },

  async createArticle(payload: {
    title: string;
    category: string;
    markdownContent: string;
    referencesText: string;
    submitForReview: boolean;
  }): Promise<Article> {
    const res = await fetch(`${API_URL}/admin/articles`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Erro ao salvar artigo');
    return res.json();
  },

  async changeArticleStatus(id: number, status: ArticleStatus): Promise<Article> {
    const res = await fetch(`${API_URL}/admin/articles/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Erro ao alterar status');
    return res.json();
  },

  async createColumnist(payload: {
    name: string;
    email: string;
    password: string;
    role: Role;
    specialty: string;
    bio: string;
    orcid: string;
  }): Promise<User> {
    const res = await fetch(`${API_URL}/admin/users`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Erro ao cadastrar colunista');
    return res.json();
  },

  async getCollaborations(): Promise<CollaborationProposal[]> {
    const res = await fetch(`${API_URL}/admin/collaborations`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Erro ao buscar propostas');
    return res.json();
  },
};
