import { FormEvent, useState } from 'react';
import { api } from '../../services/api';

export function CollaboratePage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    institution: '',
    areaOfExpertise: '',
    proposalSummary: '',
  });
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await api.submitCollaboration(form);
      setFeedback(res.message);
      setForm({ fullName: '', email: '', institution: '', areaOfExpertise: '', proposalSummary: '' });
    } catch {
      setFeedback('Erro ao enviar sua proposta. Verifique os campos e tente novamente.');
    }
  }

  return (
    <div className="container" style={{ paddingTop: 48, maxWidth: 680 }}>
      <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>Colabore com o REVIDENCIA</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 28 }}>
        Tem interesse em atuar como colunista ou submeter uma síntese de evidências? Envie sua proposta ao nosso conselho editorial.
      </p>

      {feedback && (
        <div className="card" style={{ borderColor: 'var(--accent)', background: '#f8fafc' }}>
          {feedback}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card">
        <div className="form-group">
          <label>Nome Completo *</label>
          <input
            className="form-control"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>E-mail Institucional ou de Contato *</label>
          <input
            type="email"
            className="form-control"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label>Instituição / Afiliação</label>
            <input
              className="form-control"
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Área de Atuação</label>
            <input
              className="form-control"
              value={form.areaOfExpertise}
              onChange={(e) => setForm({ ...form, areaOfExpertise: e.target.value })}
            />
          </div>
        </div>
        <div className="form-group">
          <label>Resumo da Pauta ou Proposta de Coluna *</label>
          <textarea
            className="form-control"
            rows={5}
            required
            value={form.proposalSummary}
            onChange={(e) => setForm({ ...form, proposalSummary: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-primary">Enviar Proposta</button>
      </form>
    </div>
  );
}
