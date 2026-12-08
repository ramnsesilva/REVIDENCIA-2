import { Link, NavLink } from 'react-router-dom';

export function Navbar() {
  const token = localStorage.getItem('revidencia_token');

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">::REVIDENCIA::</Link>
        <nav className="nav-links">
          <NavLink to="/sobre">Sobre</NavLink>
          <NavLink to="/">Divulgações</NavLink>
          <NavLink to="/colunistas">Colunistas</NavLink>
          <NavLink to="/colabore">Colabore</NavLink>
          <Link to="/admin" className="btn">
            {token ? 'Painel Editorial' : 'Espaço do Colunista'}
          </Link>
        </nav>
      </div>
    </header>
  );
}
