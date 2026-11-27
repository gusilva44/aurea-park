import * as Icons from 'lucide-react'
import { Bell, LogIn, Search } from 'lucide-react'
import { menu } from '../data/mockData'

import logo from '../assets/logo.png'

const labels = { public: 'Visão pública', client: 'Área do cliente', admin: 'Administração' }
const navigationLabels = {
  public: 'Explore o parque',
  client: 'Sua experiência',
  admin: 'Operação',
}

export function AppLayout({ mode, page, user, onNavigate, onModeChange, onSignOut, children }) {
  const availableModes = Object.entries(labels).filter(([value]) => {
    if (value === 'public') return true
    if (value === 'client') return Boolean(user)
    return user?.role === 'gestao'
  })
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => onNavigate('home', 'public')}>
          <img src={logo} style={{ width: '40%', backgroundColor: 'none' }} />
          <span>
            <strong>
              AUREA
              <br />
              PARK
            </strong>
            <small>SEU LUGAR PARA VIVER MAIS</small>
          </span>
        </button>

        <nav>
          <span className="nav-label">{navigationLabels[mode]}</span>

          {menu[mode].map(([id, text, iconName]) => {
            const Icon = Icons[iconName]

            return (
              <button
                key={id}
                className={`nav-item ${page === id ? 'active' : ''}`}
                onClick={() => onNavigate(id)}
              >
                {Icon && <Icon size={19} strokeWidth={1.8} />}
                <span>{text}</span>
              </button>
            )
          })}
        </nav>

        <p className="sidebar-note">
          Experiência demonstrativa
          <br />
          Aurea Park
        </p>
      </aside>
      <section className="shell">
        <header className="topbar">
          <div className="search">
            <Search size={18} strokeWidth={1.8} aria-hidden="true" />
            <input
              aria-label="Buscar telas, produtos e atrações"
              placeholder="Busque telas, produtos, atrações..."
            />
          </div>
          <div className="top-actions">
            <select value={mode} onChange={(event) => onModeChange(event.target.value)}>
              {availableModes.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            <button
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => onNavigate('notifications', 'client')}
            >
              <Bell size={19} strokeWidth={1.8} aria-hidden="true" />
            </button>
            {user ? (
              <>
                <button
                  className="avatar user-avatar"
                  title={user.name}
                  onClick={() => onNavigate('profile', 'client')}
                >
                  {user.name.slice(0, 2).toUpperCase()}
                </button>
                <button className="logout-button" onClick={onSignOut}>
                  Sair
                </button>
              </>
            ) : (
              <button
                aria-label="Entrar na conta"
                title="Entrar"
                onClick={() => onNavigate('auth', 'public')}
              >
                <LogIn size={19} strokeWidth={1.8} aria-hidden="true" />
              </button>
            )}
          </div>
        </header>
        <main className="content">
          {children}
          <footer>
            Protótipo de interface. Pagamentos, QR Codes, controle de acesso, estoque, reservas e
            dados ainda são simulados.
          </footer>
        </main>
      </section>
    </div>
  )
}
