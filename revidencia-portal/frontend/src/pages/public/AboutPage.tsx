export function AboutPage() {
  return (
    <div className="container" style={{ paddingTop: 48, maxWidth: 760 }}>
      <h1 style={{ fontSize: '2rem', marginBottom: 16 }}>Sobre o REVIDENCIA</h1>
      <div className="card">
        <p style={{ marginBottom: 16 }}>
          O <strong>REVIDENCIA</strong> é um portal dedicado à divulgação científica e à disseminação de práticas baseadas em evidências.
        </p>
        <p style={{ marginBottom: 16 }}>
          Nosso objetivo é aproximar pesquisadores, profissionais e a comunidade geral por meio de textos revisados, transparentes quanto às suas fontes e livres de sensacionalismo.
        </p>
        <p>
          Cada coluna publicada passa por processamento editorial e curadoria, mantendo o compromisso com o rigor metodológico e a clareza comunicativa.
        </p>
      </div>
    </div>
  );
}
