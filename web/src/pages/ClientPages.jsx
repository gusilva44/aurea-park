import { Button, Card, EmptyState, ListRow, PageHeader } from '../components/ui'
import { AppIcon } from '../components/icons'
import { Download, Expand, Printer } from 'lucide-react'
import { api } from '../services/api'
import { QRCodeSVG } from 'qrcode.react'
import { formatPhone, formatPhoneInput } from '../utils/inputFormatters'

const openPdf = (url) => window.open(url, '_blank', 'noopener,noreferrer')

const downloadPdf = (url) => {
  const link = document.createElement('a')
  link.href = url
  link.click()
}

export function DashboardPage({ profile, tickets, reservations, navigate }) {
  const metrics = [
      ['Plano atual', profile.plan?.name || 'Sem plano'],
      ['Ingressos', tickets.length],
      ['Reservas', reservations.length],
      ['Avisos', '2'],
    ],
    shortcuts = [
      ['Wallet', 'Minha carteirinha', 'wallet'],
      ['ShoppingBag', 'Comprar na loja', 'shop'],
      ['CalendarCheck', 'Fazer reserva', 'reservations'],
      ['Ticket', 'Meus ingressos', 'tickets'],
      ['Gift', 'Benefícios', 'benefits'],
      ['Bell', 'Notificações', 'notifications'],
    ]
  return (
    <>
      <PageHeader
        title={`Olá, ${profile.name.split(' ')[0]}!`}
        text="Seu espaço para acompanhar tudo o que acontece no Aurea Park."
        action={<Button onClick={() => navigate('wallet')}>Ver Aurea ID</Button>}
      />
      <div className="grid four">
        {metrics.map(([name, value]) => (
          <Card className="metric" key={name}>
            <small>{name}</small>
            <strong>{value}</strong>
            <span>Em acompanhamento</span>
          </Card>
        ))}
      </div>
      <section className="section">
        <h2>Acesso rápido</h2>
        <div className="grid">
          {shortcuts.map(([icon, name, page]) => (
            <Card key={name}>
              <span className="tile-icon">
                <AppIcon name={icon} />
              </span>
              <h3>{name}</h3>
              <p>Acesse e acompanhe sua experiência.</p>
              <Button variant="ghost small" onClick={() => navigate(page)}>
                Acessar
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}

export function PlansPage({ plans, user, refreshAccount, notify }) {
  return (
    <>
      <PageHeader
        title="Planos e associação"
        text="Compare possibilidades. Valores, benefícios e regras definitivas serão definidos pelo Aurea Park."
      />
      <div className="grid two">
        {plans.map((plan, index) => (
          <Card className="plan" key={plan.id}>
            <span className="tile-icon">
              <AppIcon name={index ? 'Users' : 'Crown'} />
            </span>
            <span className="pill">{plan.code?.toUpperCase()}</span>
            <h2>{plan.name}</h2>
            <p>{plan.description || 'Detalhes do plano serão divulgados pelo Aurea Park.'}</p>
            <strong className="price">R$ {Number(plan.price).toFixed(2)}</strong>
            <ul>
              <li>Carteirinha digital</li>
              <li>Consulta de benefícios</li>
              <li>Condições de acesso a definir</li>
            </ul>
            <Button
              onClick={() => {
                if (!user) return notify('Entre na sua conta para trocar de plano.')
                api.plans
                  .change(plan.id)
                  .then(async () => {
                    await refreshAccount()
                    notify('Plano atualizado.')
                  })
                  .catch((error) => notify(error.message))
              }}
            >
              Escolher plano
            </Button>
          </Card>
        ))}
      </div>
    </>
  )
}

export function ShopPage({ products, cart, total, addCart, setCart, setModal, setOrders, notify }) {
  return (
    <>
      <PageHeader
        title="Loja do parque"
        text="Produtos para comprar online e retirar presencialmente no Aurea Park."
        action={
          <Button
            variant="ghost"
            onClick={() =>
              setModal({
                title: 'Seu carrinho',
                content: <CartModal {...{ cart, total, setCart, setModal, setOrders, notify }} />,
              })
            }
          >
            Carrinho ({cart.length})
          </Button>
        }
      />
      <div className="grid">
        {products.map((product) => (
          <Card className="product" key={product.id}>
            {product.imagePath ? (
              <img
                className="catalog-image"
                src={api.asset(product.imagePath)}
                alt={product.name}
              />
            ) : (
              <span className="product-icon">
                <AppIcon name={product.icon} />
              </span>
            )}
            <small>{product.category}</small>
            <h3>{product.name}</h3>
            <strong>R$ {product.price},00</strong>
            <p>{product.description || 'Retirada presencial no parque.'}</p>
            <Button onClick={() => addCart(product)}>Adicionar</Button>
          </Card>
        ))}
      </div>
    </>
  )
}
function CartModal({ cart, total, setCart, setModal, setOrders, notify }) {
  const checkout = async () => {
    if (!cart.length) return
    try {
      const order = await api.orders.create(
        { items: cart.map((item) => ({ productId: item.id, quantity: item.qty })) },
        crypto.randomUUID()
      )
      setOrders((items) => [order, ...items])
      setCart([])
      setModal(null)
      notify('Pedido criado. Acompanhe o status na sua conta.')
    } catch (error) {
      notify(error.message)
    }
  }
  return (
    <>
      {cart.length ? (
        cart.map((item) => (
          <ListRow key={item.id}>
            <span>
              <b>{item.name}</b>
              <small>R$ {item.price},00</small>
            </span>
            <span>
              <Button
                variant="ghost small"
                onClick={() =>
                  setCart((items) =>
                    items.map((current) =>
                      current.id === item.id
                        ? { ...current, qty: Math.max(1, current.qty - 1) }
                        : current
                    )
                  )
                }
              >
                <AppIcon name="Minus" size={16} />
              </Button>{' '}
              {item.qty}{' '}
              <Button
                variant="ghost small"
                onClick={() =>
                  setCart((items) =>
                    items.map((current) =>
                      current.id === item.id ? { ...current, qty: current.qty + 1 } : current
                    )
                  )
                }
              >
                <AppIcon name="Plus" size={16} />
              </Button>
            </span>
          </ListRow>
        ))
      ) : (
        <p>Seu carrinho está vazio.</p>
      )}
      <h3>Total: R$ {total},00</h3>
      <Button onClick={checkout}>Confirmar retirada</Button>
    </>
  )
}

export function TicketsPage({ tickets, setTickets, setModal, notify }) {
  return (
    <>
      <PageHeader
        title="Ingressos"
        text="Planeje sua visita e acompanhe seus ingressos digitais."
        action={
          <Button
            onClick={() =>
              setModal({
                title: 'Comprar ingresso',
                content: (
                  <TicketForm
                    notify={notify}
                    onDone={(ticket) => {
                      setTickets((items) => [ticket, ...items])
                      setModal(null)
                      notify('Ingresso criado.')
                    }}
                  />
                ),
              })
            }
          >
            Comprar ingresso
          </Button>
        }
      />
      {tickets.length ? (
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <DigitalTicket
              key={ticket.id}
              ticket={ticket}
              pdfUrl={api.tickets.pdf(ticket.id)}
              onZoom={() =>
                setModal({
                  title: `Ingresso #${ticket.id}`,
                  content: <DigitalTicket ticket={ticket} />,
                })
              }
            />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            title="Nenhum ingresso por enquanto"
            text="Escolha uma data para começar a planejar sua visita."
          />
        </Card>
      )}
    </>
  )
}

function DigitalTicket({ ticket, pdfUrl, onZoom }) {
  const code = ticket.qrCode || ticket.barcode
  const date = new Date(`${ticket.date}T00:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
  const status =
    { valid: 'Válido', used: 'Utilizado', cancelled: 'Cancelado' }[ticket.status] || ticket.status

  return (
    <article className={`digital-ticket ${ticket.status !== 'valid' ? 'inactive' : ''}`}>
      <div className="ticket-main">
        <div className="ticket-brand">
          <span>A</span>
          <b>AUREA PARK</b>
          <small>INGRESSO DIGITAL</small>
        </div>
        <span className={`pill ${ticket.status !== 'valid' ? 'warn' : ''}`}>{status}</span>
        <h2>{ticket.type}</h2>
        <p className="ticket-date">{date}</p>
        <div className="ticket-details">
          <span>
            <small>Visitantes</small>
            <strong>{ticket.qty} pessoa(s)</strong>
          </span>
          <span>
            <small>Ingresso</small>
            <strong>#{ticket.id}</strong>
          </span>
        </div>
      </div>
      <div className="ticket-qr">
        <div className="ticket-qr-code">
          {code ? <QRCodeSVG value={code} size={148} level="M" includeMargin /> : null}
        </div>
        <strong>Apresente na entrada</strong>
        <small>QR code único do seu ingresso</small>
        <code>{code}</code>
      </div>
      {pdfUrl ? <DocumentActions onZoom={onZoom} pdfUrl={pdfUrl} /> : null}
    </article>
  )
}

function DocumentActions({ onZoom, pdfUrl }) {
  return (
    <div className="document-actions">
      {onZoom ? (
        <Button variant="ghost small" onClick={onZoom}>
          <Expand size={16} aria-hidden="true" /> Ampliar
        </Button>
      ) : null}
      <Button variant="ghost small" onClick={() => openPdf(pdfUrl)}>
        <Printer size={16} aria-hidden="true" /> Imprimir
      </Button>
      <Button variant="small" onClick={() => downloadPdf(`${pdfUrl}?download=1`)}>
        <Download size={16} aria-hidden="true" /> Baixar PDF
      </Button>
    </div>
  )
}

function TicketForm({ onDone, notify }) {
  return (
    <form
      className="form-grid"
      onSubmit={async (event) => {
        event.preventDefault()
        try {
          const ticket = await api.tickets.create(Object.fromEntries(new FormData(event.target)))
          onDone(ticket)
        } catch (error) {
          notify(error.message)
        }
      }}
    >
      <label>
        Data da visita
        <input required name="date" type="date" />
      </label>
      <label>
        Modalidade
        <select name="type">
          <option>Visitante</option>
          <option>Grupo</option>
        </select>
      </label>
      <label>
        Quantidade
        <input name="qty" type="number" min="1" defaultValue="1" />
      </label>
      <Button>Continuar</Button>
    </form>
  )
}

export function ReservationsPage({ reservations, setReservations, setModal, notify }) {
  return (
    <>
      <PageHeader
        title="Reservas e hospedagem"
        text="Chalés, quadras, atividades, aulas e experiências em uma única jornada."
        action={
          <Button
            onClick={() =>
              setModal({
                title: 'Nova reserva',
                content: (
                  <ReservationForm
                    notify={notify}
                    onDone={(reservation) => {
                      setReservations((items) => [reservation, ...items])
                      setModal(null)
                      notify('Solicitação de reserva criada.')
                    }}
                  />
                ),
              })
            }
          >
            Nova reserva
          </Button>
        }
      />
      <Card>
        {reservations.length ? (
          reservations.map((item, index) => (
            <ListRow key={index}>
              <span>
                <b>{item.resourceType}</b>
                <small>{new Date(item.reservedFor).toLocaleDateString('pt-BR')}</small>
              </span>
              <span className="pill">{item.status}</span>
            </ListRow>
          ))
        ) : (
          <EmptyState
            title="Ainda não há reservas"
            text="Escolha uma experiência para consultar a disponibilidade."
          />
        )}
      </Card>
    </>
  )
}
function ReservationForm({ onDone, notify }) {
  return (
    <form
      className="form-grid"
      onSubmit={async (event) => {
        event.preventDefault()
        const { type, date } = Object.fromEntries(new FormData(event.target))
        const resourceId = { Chalé: 1, Quadra: 2, Atividade: 3, Aula: 4 }[type]
        try {
          const reservation = await api.reservations.create({
            resourceType: type,
            resourceId,
            reservedFor: `${date} 12:00:00`,
          })
          onDone(reservation)
        } catch (error) {
          notify(error.message)
        }
      }}
    >
      <label>
        Experiência
        <select name="type">
          <option>Chalé</option>
          <option>Quadra</option>
          <option>Atividade</option>
          <option>Aula</option>
        </select>
      </label>
      <label>
        Data
        <input name="date" type="date" required />
      </label>
      <label>
        Participantes
        <input name="people" type="number" min="1" defaultValue="2" />
      </label>
      <Button>Solicitar reserva</Button>
    </form>
  )
}

export function ProfilePage({ profile, updateProfile, notify }) {
  return (
    <>
      <PageHeader title="Meu perfil" text="Mantenha seus dados de contato atualizados." />
      <Card>
        <form
          className="form-grid"
          onSubmit={async (event) => {
            event.preventDefault()
            try {
              await updateProfile(Object.fromEntries(new FormData(event.target)))
              notify('Perfil atualizado.')
            } catch (error) {
              notify(error.message)
            }
          }}
        >
          <label>
            Nome
            <input name="name" defaultValue={profile.name} required />
          </label>
          <label>
            E-mail
            <input name="email" type="email" defaultValue={profile.email} required />
          </label>
          <label>
            Telefone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="numeric"
              defaultValue={formatPhone(profile.phone)}
              maxLength="15"
              onChange={formatPhoneInput}
              required
            />
          </label>
          <Button variant="small">Salvar alterações</Button>
        </form>
      </Card>
    </>
  )
}
export function WalletPage({ profile, membershipCard, setModal }) {
  const pdfUrl = api.profile.cardPdf()
  return (
    <>
      <PageHeader
        title="Aurea ID e carteirinha"
        text="Identificação visual para explorar o fluxo de acesso."
      />
      <MembershipCard profile={profile} membershipCard={membershipCard} />
      <DocumentActions
        pdfUrl={pdfUrl}
        onZoom={() =>
          setModal({
            title: 'Aurea ID',
            content: <MembershipCard profile={profile} membershipCard={membershipCard} />,
          })
        }
      />
    </>
  )
}

function MembershipCard({ profile, membershipCard }) {
  return (
    <div className="id-card">
      <div>
        <span>AUREA PARK · ID</span>
        <i>{profile.name[0]}</i>
        <h2>{profile.name}</h2>
        <p>
          {profile.plan?.name || 'Plano não informado'} · Status{' '}
          {membershipCard?.membership?.status || 'indisponível'}
        </p>
        <small>Aurea ID {membershipCard?.membership?.id || 'indisponível'}</small>
      </div>
      {membershipCard?.qrCode ? (
        <div className="qr">
          <QRCodeSVG value={membershipCard.qrCode} size={132} level="M" includeMargin />
        </div>
      ) : null}
    </div>
  )
}
export function BenefitsPage() {
  return (
    <>
      <PageHeader
        title="Benefícios e promoções"
        text="Confira elegibilidade, condições e validade antes de utilizar."
      />
      <div className="grid">
        {['Acesso a benefícios do plano', 'Condição especial na loja', 'Campanha sazonal'].map(
          (name, index) => (
            <Card key={name}>
              <span className="tile-icon">
                <AppIcon name="Gift" />
              </span>
              <span className={`pill ${index === 2 ? 'warn' : ''}`}>
                {index === 2 ? 'EXPIRADO' : 'DISPONÍVEL'}
              </span>
              <h3>{name}</h3>
              <p>Elegibilidade, período e limitações serão definidos pelo Aurea Park.</p>
            </Card>
          )
        )}
      </div>
    </>
  )
}
export function NotificationsPage() {
  return (
    <>
      <PageHeader title="Notificações" text="Acompanhe as novidades da sua conta." />
      <Card>
        <ListRow>
          <span>
            <b>Bem-vindo ao Aurea Park</b>
            <small>Conta · agora</small>
          </span>
          <span className="pill">NOVA</span>
        </ListRow>
        <ListRow>
          <span>
            <b>Confira sua próxima visita</b>
            <small>Experiência · ontem</small>
          </span>
        </ListRow>
      </Card>
    </>
  )
}
