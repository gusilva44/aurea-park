import { useEffect, useRef, useState } from 'react'
import { Pencil, RefreshCw, Send, Trash2 } from 'lucide-react'
import { BrowserQRCodeReader } from '@zxing/browser'
import { Button, Card, EmptyState, ListRow, PageHeader } from '../components/ui'
import { api } from '../services/api'
import { formatPhone, formatPhoneInput } from '../utils/inputFormatters'

const titles = {
  'admin-dashboard': 'Painel geral da operação',
  'admin-clients': 'Clientes e associados',
  'admin-plans': 'Planos e benefícios',
  'admin-products': 'Produtos e loja',
  'admin-orders': 'Pedidos',
  'admin-access': 'Ingressos e acessos',
  'admin-reservations': 'Reservas e hospedagem',
  'admin-attractions': 'Atrações e programação',
  'admin-users': 'Equipe e permissões',
  'admin-comms': 'Comunicações',
  'admin-reports': 'Relatórios',
}

const money = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value || 0))

export function AdminPage({
  page,
  products,
  setProducts,
  attractions,
  setAttractions,
  notify,
  setModal,
}) {
  const [data, setData] = useState({ dashboard: null, users: [], orders: [], reservations: [], tickets: [], plans: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      const [dashboard, users, orders, reservations, tickets, adminPlans] = await Promise.all([
        api.admin.dashboard(),
        api.admin.users(),
        api.admin.orders(),
        api.admin.reservations(),
        api.admin.tickets(),
        api.admin.plans(),
      ])
      setData({ dashboard, users, orders, reservations, tickets, plans: adminPlans })
    } catch (error) {
      setError(error.message)
      notify(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    loadAdminData()
      .then((nextData) => active && setData(nextData))
      .catch((error) => {
        if (!active) return
        setError(error.message)
        notify(error.message)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [notify])

  if (page === 'admin-dashboard')
    return <AdminDashboard data={data.dashboard} loading={loading} error={error} refresh={refresh} />
  if (page === 'admin-clients') {
    return (
      <ClientsPage
        users={data.users}
        plans={data.plans}
        refresh={refresh}
        setModal={setModal}
        notify={notify}
      />
    )
  }
  if (page === 'admin-products') {
    return (
      <ProductsPage
        products={products}
        setProducts={setProducts}
        setModal={setModal}
        notify={notify}
      />
    )
  }
  if (page === 'admin-attractions') {
    return (
      <AttractionsPage
        attractions={attractions}
        setAttractions={setAttractions}
        setModal={setModal}
        notify={notify}
      />
    )
  }
  if (page === 'admin-orders') return <OrdersPage orders={data.orders} refresh={refresh} notify={notify} />
  if (page === 'admin-access') return <AccessPage tickets={data.tickets} notify={notify} refresh={refresh} />
  if (page === 'admin-reservations') return <ReservationsPage reservations={data.reservations} refresh={refresh} notify={notify} />
  if (page === 'admin-plans') return <PlansPage plans={data.plans} refresh={refresh} setModal={setModal} notify={notify} />
  if (page === 'admin-users') return <TeamPage users={data.users} refresh={refresh} notify={notify} />
  if (page === 'admin-comms') return <CommunicationsPage notify={notify} />
  if (page === 'admin-reports') return <ReportsPage dashboard={data.dashboard} />

  return (
    <>
      <PageHeader
        admin
        title={titles[page] || 'Administração'}
        text="Esta seção ainda não possui uma operação configurada."
      />
      <EmptyState
        title="Em preparação"
        text="Os dados desta área serão conectados quando o fluxo estiver definido."
      />
    </>
  )
}

async function loadAdminData() {
  const [dashboard, users, orders, reservations, tickets, plans] = await Promise.all([
    api.admin.dashboard(),
    api.admin.users(),
    api.admin.orders(),
    api.admin.reservations(),
    api.admin.tickets(),
    api.admin.plans(),
  ])
  return { dashboard, users, orders, reservations, tickets, plans }
}

function AdminDashboard({ data, loading, error, refresh }) {
  const metrics = data
    ? [
        ['Usuários cadastrados', data.users],
        ['Vendas confirmadas', money(data.salesTotal)],
        ['Pedidos pendentes', data.pendingOrders],
        ['Reservas em aberto', data.activeReservations],
        ['Associações ativas', data.activeMemberships],
        ['Ingressos válidos', data.validTickets],
      ]
    : []
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-dashboard']}
        text="Indicadores atualizados a partir dos registros reais da plataforma."
        action={
          <Button variant="ghost small" onClick={refresh}>
            <RefreshCw size={16} /> Atualizar
          </Button>
        }
      />
      {loading ? (
        <EmptyState title="Carregando dados" text="Consultando os registros atuais do sistema." />
      ) : null}
      {!loading && error ? (
        <EmptyState title="Não foi possível carregar o painel" text={`${error} Verifique se a API e o banco de dados estão ativos.`} />
      ) : null}
      <div className="grid three">
        {metrics.map(([title, value]) => (
          <Card className="metric" key={title}>
            <small>{title}</small>
            <strong>{value}</strong>
            <span>Dados reais do sistema</span>
          </Card>
        ))}
      </div>
    </>
  )
}

function ClientsPage({ users, plans, refresh, setModal, notify }) {
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-clients']}
        text="Consulte e atualize os dados reais dos clientes e associados."
      />
      <Card>
        {users.length ? (
          users.map((user) => (
            <ListRow key={user.id}>
              <span>
                <b>{user.name}</b>
                <small>
                  {user.email} · {user.plan?.name || 'Sem plano'} ·{' '}
                  {user.membership?.status || 'Sem associação'}
                </small>
              </span>
              <Button
                variant="ghost small"
                onClick={() =>
                  setModal({
                    title: `Editar ${user.name}`,
                    content: (
                      <ClientForm
                        user={user}
                        plans={plans}
                        refresh={refresh}
                        setModal={setModal}
                        notify={notify}
                      />
                    ),
                  })
                }
              >
                <Pencil size={15} /> Editar
              </Button>
            </ListRow>
          ))
        ) : (
          <EmptyState title="Nenhum cliente encontrado" text="Os cadastros aparecerão aqui." />
        )}
      </Card>
    </>
  )
}

function ClientForm({ user, plans, refresh, setModal, notify }) {
  const submit = async (event) => {
    event.preventDefault()
    try {
      await api.admin.updateUser(user.id, Object.fromEntries(new FormData(event.currentTarget)))
      await refresh()
      setModal(null)
      notify('Dados do cliente atualizados.')
    } catch (error) {
      notify(error.message)
    }
  }
  return (
    <form className="form-grid" onSubmit={submit}>
      <label>
        Nome
        <input name="name" defaultValue={user.name} required />
      </label>
      <label>
        E-mail
        <input name="email" type="email" defaultValue={user.email} required />
      </label>
      <label>
        Telefone
        <input
          name="phone"
          type="tel"
          inputMode="numeric"
          maxLength="15"
          defaultValue={formatPhone(user.phone)}
          onChange={formatPhoneInput}
        />
      </label>
      <label>
        Plano
        <select name="planId" defaultValue={user.plan?.id || ''}>
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Status da associação
        <select name="membershipStatus" defaultValue={user.membership?.status || 'active'}>
          <option value="active">Ativa</option>
          <option value="suspended">Suspensa</option>
          <option value="cancelled">Cancelada</option>
        </select>
      </label>
      <Button>Salvar dados</Button>
    </form>
  )
}

function ProductsPage({ products, setProducts, setModal, notify }) {
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-products']}
        text="Itens reais publicados na loja do parque."
        action={
          <Button
            onClick={() =>
              setModal({
                title: 'Cadastrar produto',
                content: (
                  <ProductForm setProducts={setProducts} setModal={setModal} notify={notify} />
                ),
              })
            }
          >
            + Novo produto
          </Button>
        }
      />
      <div className="grid three">
        {products.map((product) => (
          <Card key={product.id}>
            <b>{product.name}</b>
            <p>
              {product.category} · {money(product.price)}
            </p>
            <small>Estoque: {product.stock ?? 'não informado'}</small>
          </Card>
        ))}
      </div>
    </>
  )
}

function AttractionsPage({ attractions, setAttractions, setModal, notify }) {
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-attractions']}
        text="Atrações publicadas no catálogo público."
        action={
          <Button
            onClick={() =>
              setModal({
                title: 'Cadastrar atração',
                content: (
                  <AttractionForm
                    setAttractions={setAttractions}
                    setModal={setModal}
                    notify={notify}
                  />
                ),
              })
            }
          >
            + Nova atração
          </Button>
        }
      />
      <Card>
        {attractions.map((item) => (
          <ListRow key={item.id || item.name}>
            <span>
              <b>{item.name}</b>
              <small>
                {item.type} · {item.time}
              </small>
            </span>
            <span className="pill">{item.status}</span>
          </ListRow>
        ))}
      </Card>
    </>
  )
}

function OrdersPage({ orders, refresh, notify }) {
  const updateStatus = async (id, status) => {
    try { await api.admin.updateOrderStatus(id, status); await refresh(); notify('Status do pedido atualizado.') } catch (error) { notify(error.message) }
  }
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-orders']}
        text="Pedidos reais feitos pelos clientes."
      />
      <Card>
        {orders.length ? (
          orders.map((order) => (
            <ListRow key={order.id}>
              <span>
                <b>
                  Pedido #{order.id} · {order.customerName}
                </b>
                <small>
                  {new Date(order.createdAt).toLocaleString('pt-BR')} · {money(order.total)}
                </small>
              </span>
              <select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)} aria-label={`Status do pedido ${order.id}`}>
                <option value="pending">Pendente</option><option value="paid">Pago</option><option value="fulfilled">Finalizado</option><option value="cancelled">Cancelado</option>
              </select>
            </ListRow>
          ))
        ) : (
          <EmptyState title="Nenhum pedido" text="Os pedidos feitos na loja aparecerão aqui." />
        )}
      </Card>
    </>
  )
}

function ReservationsPage({ reservations, refresh, notify }) {
  const updateStatus = async (id, status) => {
    try { await api.admin.updateReservationStatus(id, status); await refresh(); notify('Status da reserva atualizado.') } catch (error) { notify(error.message) }
  }
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-reservations']}
        text="Reservas reais solicitadas pelos clientes."
      />
      <Card>
        {reservations.length ? (
          reservations.map((item) => (
            <ListRow key={item.id}>
              <span>
                <b>
                  {item.resourceType} · {item.customerName}
                </b>
                <small>{new Date(item.reservedFor).toLocaleString('pt-BR')}</small>
              </span>
              <select value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)} aria-label={`Status da reserva ${item.id}`}>
                <option value="pending">Pendente</option><option value="confirmed">Confirmada</option><option value="checked_in">Check-in feito</option><option value="cancelled">Cancelada</option>
              </select>
            </ListRow>
          ))
        ) : (
          <EmptyState title="Nenhuma reserva" text="As reservas solicitadas aparecerão aqui." />
        )}
      </Card>
    </>
  )
}

function AccessPage({ tickets, notify, refresh }) {
  return (
    <>
      <PageHeader admin title={titles['admin-access']} text="Ingressos emitidos pelos clientes e o status atual de acesso." />
      <AccessValidator notify={notify} refresh={refresh} />
      <Card>
        {tickets.length ? tickets.map((ticket) => (
          <ListRow key={ticket.id}>
            <span>
              <b>Ingresso #{ticket.id} · {ticket.customerName}</b>
              <small>{ticket.type} · {new Date(ticket.visitDate).toLocaleDateString('pt-BR')} · {ticket.qty} pessoa(s)</small>
            </span>
            <span className="pill">{ticket.status}</span>
          </ListRow>
        )) : <EmptyState title="Nenhum ingresso emitido" text="Os ingressos comprados aparecerão aqui." />}
      </Card>
    </>
  )
}

function AccessValidator({ notify, refresh }) {
  const videoRef = useRef(null)
  const scannerControlsRef = useRef(null)
  const scanningRef = useRef(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [result, setResult] = useState(null)
  const [cameraMessage, setCameraMessage] = useState('')

  const stopCamera = () => {
    scannerControlsRef.current?.stop()
    scannerControlsRef.current = null
    setCameraActive(false)
  }

  const validate = async (code) => {
    if (!code?.trim() || scanningRef.current) return
    scanningRef.current = true
    try {
      const validation = await api.accessValidation.validate(code.trim())
      setResult(validation)
      await refresh()
      notify(validation.type === 'ticket' ? 'Ingresso validado com sucesso.' : 'Carteirinha validada com sucesso.')
    } catch (error) {
      setResult({ error: error.message })
      notify(error.message)
    } finally {
      scanningRef.current = false
    }
  }

  const startCamera = async () => {
    setResult(null)
    setCameraMessage('')
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Câmera indisponível')
      const reader = new BrowserQRCodeReader()
      const controls = await reader.decodeFromConstraints(
        { audio: false, video: { facingMode: { ideal: 'environment' } } },
        videoRef.current,
        (scanResult) => {
          if (!scanResult || scanningRef.current) return
          stopCamera()
          validate(scanResult.getText())
        },
      )
      scannerControlsRef.current = controls
      setCameraActive(true)
    } catch (error) {
      setCameraMessage('Não foi possível acessar a câmera. Verifique a permissão e tente novamente.')
    }
  }

  useEffect(() => () => stopCamera(), [])

  return (
    <Card className="access-validator">
      <h3>Validar acesso</h3>
      <p>Leia o QR Code do ingresso ou da carteirinha. Ingressos válidos são marcados como utilizados após a validação.</p>
      <video className={`scanner-video ${cameraActive ? '' : 'hidden'}`} ref={videoRef} muted playsInline />
      {cameraMessage ? <p className="form-message">{cameraMessage}</p> : null}
      <div className="access-actions">
        <Button onClick={cameraActive ? stopCamera : startCamera}>{cameraActive ? 'Parar câmera' : 'Ler com câmera'}</Button>
        <form onSubmit={(event) => { event.preventDefault(); validate(new FormData(event.currentTarget).get('code')); event.currentTarget.reset() }}>
          <input name="code" placeholder="Cole ou digite o código" required />
          <Button>Validar código</Button>
        </form>
      </div>
      {result ? <div className={`validation-result ${result.error ? 'error' : 'success'}`}>{result.error ? result.error : result.type === 'ticket' ? `Ingresso #${result.ticket.id} validado.` : `Carteirinha #${result.membership.id} validada.`}</div> : null}
    </Card>
  )
}

function PlansPage({ plans, refresh, setModal, notify }) {
  const edit = (plan = null) => setModal({ title: plan ? `Editar ${plan.name}` : 'Criar plano', content: <PlanForm plan={plan} refresh={refresh} setModal={setModal} notify={notify} /> })
  return <>
    <PageHeader admin title={titles['admin-plans']} text="Crie, altere, desative ou remova os planos disponíveis para associação." action={<Button onClick={() => edit()}>+ Novo plano</Button>} />
    <Card>{plans.length ? plans.map((plan) => <ListRow key={plan.id}><span><b>{plan.name}</b><small>{plan.code} · {money(plan.price)} · {plan.active ? 'Ativo' : 'Inativo'}</small></span><span><Button variant="ghost small" onClick={() => edit(plan)}><Pencil size={15} /> Editar</Button>{' '}<Button variant="ghost small" onClick={async () => { if (!window.confirm(`Apagar o plano ${plan.name}?`)) return; try { await api.admin.deletePlan(plan.id); await refresh(); notify('Plano removido.') } catch (error) { notify(error.message) } }}><Trash2 size={15} /> Apagar</Button></span></ListRow>) : <EmptyState title="Nenhum plano cadastrado" text="Crie o primeiro plano para começar." />}</Card>
  </>
}

function PlanForm({ plan, refresh, setModal, notify }) {
  const submit = async (event) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    data.active = data.active === 'true'
    try {
      if (plan) await api.admin.updatePlan(plan.id, data)
      else await api.admin.createPlan(data)
      await refresh(); setModal(null); notify(plan ? 'Plano atualizado.' : 'Plano criado.')
    } catch (error) { notify(error.message) }
  }
  return <form className="form-grid" onSubmit={submit}><label>Nome<input name="name" defaultValue={plan?.name} required /></label><label>Código<input name="code" defaultValue={plan?.code} placeholder="ex.: premium" pattern="[a-zA-Z0-9-]+" required /></label><label>Preço mensal<input name="price" type="number" min="0" step="0.01" defaultValue={plan?.price} required /></label><label>Status<select name="active" defaultValue={String(plan?.active ?? true)}><option value="true">Ativo</option><option value="false">Inativo</option></select></label><label className="full">Descrição<textarea name="description" defaultValue={plan?.description} /></label><Button>Salvar plano</Button></form>
}

function TeamPage({ users, refresh, notify }) {
  const changeRole = async (id, role) => {
    try { await api.admin.updateRole(id, role); await refresh(); notify('Permissão atualizada.') } catch (error) { notify(error.message) }
  }
  return <><PageHeader admin title={titles['admin-users']} text="Defina a função de cada conta da equipe no sistema." /><Card>{users.length ? users.map((user) => <ListRow key={user.id}><span><b>{user.name}</b><small>{user.email}</small></span><select value={user.role} onChange={(event) => changeRole(user.id, event.target.value)}><option value="cliente">Cliente</option><option value="operacao">Operação</option><option value="atendimento">Atendimento</option><option value="gestao">Gestão</option></select></ListRow>) : <EmptyState title="Nenhuma conta encontrada" text="Os membros da equipe aparecerão aqui." />}</Card></>
}

function CommunicationsPage({ notify }) {
  const [sending, setSending] = useState(false)
  const submit = async (event) => {
    event.preventDefault(); setSending(true)
    try { const result = await api.admin.broadcastNotification(Object.fromEntries(new FormData(event.currentTarget))); event.currentTarget.reset(); notify(`Notificação enviada para ${result.sent} usuário(s).`) } catch (error) { notify(error.message) } finally { setSending(false) }
  }
  return <><PageHeader admin title={titles['admin-comms']} text="Envie uma notificação para todos os usuários cadastrados." /><Card><form className="form-grid" onSubmit={submit}><label className="full">Título<input name="title" maxLength="160" placeholder="Ex.: Horário especial no fim de semana" required /></label><label className="full">Mensagem<textarea name="message" placeholder="Escreva a comunicação que será recebida pelos usuários." required /></label><Button disabled={sending}><Send size={16} /> {sending ? 'Enviando...' : 'Enviar para todos'}</Button></form></Card></>
}

function ReportsPage({ dashboard }) {
  const rows = dashboard ? [['Usuários cadastrados', dashboard.users], ['Vendas confirmadas', money(dashboard.salesTotal)], ['Pedidos pendentes', dashboard.pendingOrders], ['Reservas em aberto', dashboard.activeReservations], ['Associações ativas', dashboard.activeMemberships], ['Ingressos válidos', dashboard.validTickets]] : []
  return <><PageHeader admin title={titles['admin-reports']} text="Resumo consolidado dos dados atuais do sistema." /><div className="grid three">{rows.map(([name, value]) => <Card className="metric" key={name}><small>{name}</small><strong>{value}</strong><span>Atualizado em tempo real</span></Card>)}</div></>
}

const readImage = (file) =>
  new Promise((resolve, reject) => {
    if (!file) return resolve(null)
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    reader.readAsDataURL(file)
  })

function ProductForm({ setProducts, setModal, notify }) {
  return (
    <CatalogForm
      fields={[
        ['name', 'Nome', 'text'],
        ['category', 'Categoria', 'text'],
        ['price', 'Preço', 'number'],
        ['stock', 'Estoque', 'number'],
      ]}
      onSubmit={async (data) => {
        const product = await api.admin.createProduct(data)
        setProducts((items) => [...items, product])
        setModal(null)
        notify('Produto publicado na loja.')
      }}
    />
  )
}

function AttractionForm({ setAttractions, setModal, notify }) {
  return (
    <CatalogForm
      fields={[
        ['name', 'Nome', 'text'],
        ['type', 'Tipo', 'text'],
        ['time', 'Horário', 'text'],
        ['status', 'Status', 'text'],
      ]}
      onSubmit={async (data) => {
        const attraction = await api.admin.createAttraction(data)
        setAttractions((items) => [...items, attraction])
        setModal(null)
        notify('Atração publicada no catálogo.')
      }}
    />
  )
}

function CatalogForm({ fields, onSubmit }) {
  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const imageData = await readImage(form.elements.image.files[0])
    await onSubmit({ ...Object.fromEntries(new FormData(form)), imageData })
  }
  return (
    <form
      className="form-grid"
      onSubmit={(event) => submit(event).catch((error) => alert(error.message))}
    >
      {fields.map(([name, label, type]) => (
        <label key={name}>
          {label}
          <input name={name} type={type} min={type === 'number' ? '0' : undefined} required />
        </label>
      ))}
      <label className="full">
        Descrição
        <textarea name="description" placeholder="Descreva este item" />
      </label>
      <label className="full">
        Foto
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp" required />
      </label>
      <Button>Publicar</Button>
    </form>
  )
}
