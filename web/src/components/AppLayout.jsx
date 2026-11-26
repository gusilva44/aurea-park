import * as Icons from 'lucide-react'
import { Bell, Search } from 'lucide-react'
import { menu } from '../data/mockData'

import logo from "../assets/logo.png"

const labels = { public: 'Visão pública', client: 'Área do cliente', admin: 'Administração' }
const navigationLabels = {
  public: 'Explore o parque',
  client: 'Sua experiência',
  admin: 'Operação',
}

export function AppLayout({ mode, page, onNavigate, onModeChange, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => onNavigate('home', 'public')}>
          <img src={logo} style={{ width: "40%", backgroundColor: "none" }}/>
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
            ⌕ <input placeholder="Busque telas, produtos, atrações..." />
          </div>
          <div className="top-actions">
            <select value={mode} onChange={(event) => onModeChange(event.target.value)}>
              {Object.entries(labels).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            <button 
            style={{ display: 'flex', alignItems: "center", justifyContent: "center"}}
            onClick={() => onNavigate('notifications', 'client')}>
              <Bell size={19} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <span className="avatar">AP</span>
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
