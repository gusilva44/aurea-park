import { Button, Card, EmptyState, ListRow, PageHeader } from '../components/ui'

export function DashboardPage({ profile, tickets, reservations, navigate }) {
  const metrics = [
      ['Plano atual', 'Família'],
      ['Ingressos', tickets.length],
      ['Reservas', reservations.length],
      ['Avisos', '2'],
    ],
    shortcuts = [
      ['▦', 'Minha carteirinha', 'wallet'],
      ['◫', 'Comprar na loja', 'shop'],
      ['□', 'Fazer reserva', 'reservations'],
      ['◇', 'Meus ingressos', 'tickets'],
      ['✦', 'Benefícios', 'benefits'],
      ['♧', 'Notificações', 'notifications'],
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
              <span className="tile-icon">{icon}</span>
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

export function PlansPage({ setModal, notify }) {
  return (
    <>
      <PageHeader
        title="Planos e associação"
        text="Compare possibilidades. Valores, benefícios e regras definitivas serão definidos pelo Aurea Park."
      />
      <div className="grid two">
        {['Individual', 'Família'].map((plan, index) => (
          <Card className="plan" key={plan}>
            <span className="tile-icon">{index ? '♧' : '◇'}</span>
            <span className="pill">CONCEITUAL</span>
            <h2>Plano {plan}</h2>
            <p>
              {index
                ? 'Proposta para um núcleo familiar, com gestão de dependentes.'
                : 'Proposta para uma pessoa aproveitar o parque.'}
            </p>
            <strong className="price">Valor a definir</strong>
            <ul>
              <li>Carteirinha digital</li>
              <li>Consulta de benefícios</li>
              <li>Condições de acesso a definir</li>
            </ul>
            <Button
              onClick={() =>
                setModal({
                  title: `Solicitar plano ${plan}`,
                  content: (
                    <ContactForm
                      onDone={() => {
                        setModal(null)
                        notify('Solicitação demonstrativa enviada.')
                      }}
                    />
                  ),
                })
              }
            >
              Escolher {plan}
            </Button>
          </Card>
        ))}
      </div>
    </>
  )
}

function ContactForm({ onDone }) {
  return (
    <form
      className="form-grid"
      onSubmit={(event) => {
        event.preventDefault()
        onDone()
      }}
    >
      <label>
        Nome
        <input required defaultValue="Marina Costa" />
      </label>
      <label>
        E-mail
        <input required type="email" defaultValue="marina@exemplo.com" />
      </label>
      <label className="full">
        Mensagem
        <textarea placeholder="Conte como podemos ajudar" />
      </label>
      <Button>Enviar</Button>
    </form>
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
            <span className="product-icon">{product.icon}</span>
            <small>{product.category}</small>
            <h3>{product.name}</h3>
            <strong>R$ {product.price},00</strong>
            <p>Retirada presencial no parque.</p>
            <Button onClick={() => addCart(product)}>Adicionar</Button>
          </Card>
        ))}
      </div>
    </>
  )
}
function CartModal({ cart, total, setCart, setModal, setOrders, notify }) {
  const checkout = () => {
    if (!cart.length) return
    setOrders((items) => [
      {
        id: `AP-${Math.floor(Math.random() * 8000 + 1000)}`,
        item: cart.map((item) => item.name).join(', '),
        status: 'Em preparo',
        code: `RET-${Math.floor(Math.random() * 8000 + 1000)}`,
      },
      ...items,
    ])
    setCart([])
    setModal(null)
    notify('Pedido criado. Acompanhe seu código de retirada.')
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
                −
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
                +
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
                    onDone={(ticket) => {
                      setTickets((items) => [
                        { ...ticket, code: `ING-${Math.floor(Math.random() * 9000 + 1000)}` },
                        ...items,
                      ])
                      setModal(null)
                      notify('Ingresso demonstrativo criado.')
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
      <Card>
        {tickets.length ? (
          tickets.map((ticket) => (
            <ListRow key={ticket.code}>
              <span>
                <b>{ticket.type}</b>
                <small>
                  {ticket.date} · {ticket.qty} pessoa(s)
                </small>
              </span>
              <span className="pill">{ticket.code}</span>
            </ListRow>
          ))
        ) : (
          <EmptyState
            title="Nenhum ingresso por enquanto"
            text="Escolha uma data para começar a planejar sua visita."
          />
        )}
      </Card>
    </>
  )
}
function TicketForm({ onDone }) {
  return (
    <form
      className="form-grid"
      onSubmit={(event) => {
        event.preventDefault()
        onDone(Object.fromEntries(new FormData(event.target)))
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
                    onDone={(reservation) => {
                      setReservations((items) => [
                        { ...reservation, status: 'Solicitação enviada' },
                        ...items,
                      ])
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
                <b>{item.type}</b>
                <small>
                  {item.date} · {item.people} participante(s)
                </small>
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
function ReservationForm({ onDone }) {
  return (
    <form
      className="form-grid"
      onSubmit={(event) => {
        event.preventDefault()
        onDone(Object.fromEntries(new FormData(event.target)))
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

export function ProfilePage({ profile, setProfile, notify }) {
  return (
    <>
      <PageHeader title="Meu perfil" text="Mantenha seus dados de contato atualizados." />
      <Card>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault()
            setProfile(Object.fromEntries(new FormData(event.target)))
            notify('Perfil atualizado nesta sessão.')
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
            <input name="phone" defaultValue={profile.phone} required />
          </label>
          <Button>Salvar alterações</Button>
        </form>
      </Card>
    </>
  )
}
export function WalletPage({ profile }) {
  return (
    <>
      <PageHeader
        title="Aurea ID e carteirinha"
        text="Identificação visual para explorar o fluxo de acesso."
      />
      <div className="id-card">
        <div>
          <span>AUREA PARK · ID</span>
          <i>{profile.name[0]}</i>
          <h2>{profile.name}</h2>
          <p>Plano Família · Status Ativa</p>
          <small>Válido apenas como demonstração</small>
        </div>
        <div className="qr">
          {Array.from({ length: 81 }).map((_, index) => (
            <b className={index % 3 === 0 || index % 7 === 0 ? 'on' : ''} key={index} />
          ))}
        </div>
      </div>
    </>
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
              <span className="tile-icon">✦</span>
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
