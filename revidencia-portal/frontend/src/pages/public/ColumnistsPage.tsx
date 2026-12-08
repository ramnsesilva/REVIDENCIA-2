import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { User } from '../../types/portal';

export function ColumnistsPage() {
  const [columnists, setColumnists] = useState<User[]>([]);

  useEffect(() => {
    api.getColumnists().then(setColumnists);
  }, []);

  return (
    <div className="container" style={{ paddingTop: 48 }}>
      <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>Colunistas & Conselho Editorial</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 32 }}>
        Pesquisadores e especialistas que contribuem regularmente com o portal.
      </p>
      <div className="grid-2">
        {columnists.map((col) => (
          <div key={col.id} className="card">
            <span className="badge">{col.role}</span>
            <h3 style={{ marginTop: 10, marginBottom: 4 }}>{col.name}</h3>
            <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--muted)', marginBottom: 10 }}>
              {col.specialty || 'Pesquisador(a)'}
            </p>
            <p style={{ fontSize: '0.92rem' }}>{col.bio}</p>
            {col.orcid && (
              <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 12 }}>
                ORCID: {col.orcid}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
