export function Button({ children, variant = '', ...props }) {
  return (
    <button className={`btn ${variant}`} {...props}>
      {children}
    </button>
  )
}

export function Card({ children, className = '' }) {
  return <article className={`card ${className}`}>{children}</article>
}

export function PageHeader({ title, text, action, admin = false }) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">AUREA PARK / {admin ? 'ADMINISTRAÇÃO' : 'DESCUBRA'}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ title, text }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

export function ListRow({ children }) {
  return <div className="line">{children}</div>
}

export function Modal({ title, content, close }) {
  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <section className="modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button onClick={close}>×</button>
        </div>
        {content}
      </section>
    </div>
  )
}
