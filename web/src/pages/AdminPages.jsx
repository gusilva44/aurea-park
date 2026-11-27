import { Button, Card, EmptyState, ListRow, PageHeader } from '../components/ui'
import { api } from '../services/api'

const titles = {
  'admin-dashboard': 'Painel geral da operação',
  'admin-clients': 'Clientes e associados',
  'admin-plans': 'Planos e benefícios',
  'admin-products': 'Produtos e loja',
  'admin-orders': 'Pedidos',
  'admin-access': 'Ingressos e acessos',
  'admin-reservations': 'Reservas e hospedagem',
  'admin-attractions': 'Atrações e programação',
  'admin-comms': 'Notificações e campanhas',
  'admin-users': 'Equipe e permissões',
  'admin-reports': 'Relatórios',
}

export function AdminPage({
  page,
  products,
  setProducts,
  orders,
  reservations,
  attractions,
  setAttractions,
  navigate,
  notify,
  setModal,
}) {
  if (page === 'admin-dashboard')
    return <AdminDashboard orders={orders} reservations={reservations} navigate={navigate} />
  if (page === 'admin-reports') return <ReportsPage />
  const rows = getRows(page, { products, orders, reservations, attractions })
  return (
    <>
      <PageHeader
        admin
        title={titles[page]}
        text="Gestão demonstrativa; controles reais dependem da API e das permissões do backend."
        action={
          page === 'admin-products' ? (
            <Button
              onClick={() =>
                setModal({
                  title: 'Cadastrar produto',
                  content: <ProductForm {...{ setProducts, setModal, notify }} />,
                })
              }
            >
              + Novo produto
            </Button>
          ) : page === 'admin-attractions' ? (
            <Button
              onClick={() =>
                setModal({
                  title: 'Cadastrar atração',
                  content: <AttractionForm {...{ setAttractions, setModal, notify }} />,
                })
              }
            >
              + Nova atração
            </Button>
          ) : null
        }
      />
      <Card>
        {rows.length ? (
          rows.map(([title, description, status], index) => (
            <ListRow key={index}>
              <span>
                <b>{title}</b>
                <small>{description}</small>
              </span>
              <span className="pill">{status}</span>
            </ListRow>
          ))
        ) : (
          <EmptyState
            title="Nenhum item para exibir"
            text="Os dados desta seção serão fornecidos pelo backend."
          />
        )}
      </Card>
    </>
  )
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
        notify('Produto cadastrado e publicado na loja.')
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
        notify('Atração cadastrada e publicada no catálogo.')
      }}
    />
  )
}

function CatalogForm({ fields, onSubmit }) {
  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const imageData = await readImage(form.elements.image.files[0])
    await onSubmit({ ...data, imageData })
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
        <textarea name="description" placeholder="Descreva a experiência ou produto" />
      </label>
      <label className="full">
        Foto
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp" />
      </label>
      <Button>Publicar</Button>
    </form>
  )
}

function AdminDashboard({ orders, reservations, navigate }) {
  const metrics = [
    ['Usuários', '1.284'],
    ['Vendas', 'R$ 18,4 mil'],
    ['Pedidos pendentes', orders.length],
    ['Reservas', reservations.length + 23],
    ['Assinaturas', '642'],
    ['Acessos', '318'],
  ]
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-dashboard']}
        text="Indicadores fictícios para explorar o painel administrativo."
        action={<Button onClick={() => navigate('admin-reports')}>Ver relatórios</Button>}
      />
      <div className="grid four">
        {metrics.map(([title, value]) => (
          <Card className="metric" key={title}>
            <small>{title}</small>
            <strong>{value}</strong>
            <span>Exemplo demonstrativo</span>
          </Card>
        ))}
      </div>
    </>
  )
}
function ReportsPage() {
  return (
    <>
      <PageHeader
        admin
        title={titles['admin-reports']}
        text="Painéis ilustrativos para apoiar a gestão."
      />
      <div className="grid">
        {[
          ['Vendas', 68],
          ['Assinaturas', 82],
          ['Pedidos', 52],
          ['Reservas', 44],
          ['Acessos', 76],
          ['Benefícios', 31],
        ].map(([name, value]) => (
          <Card key={name}>
            <h3>{name}</h3>
            <p>Indicador ilustrativo · {value}%</p>
            <div className="bar">
              <span style={{ width: `${value}%` }} />
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
function getRows(page, { products, orders, reservations, attractions }) {
  if (page === 'admin-products')
    return products.map((item) => [item.name, `${item.category} · R$ ${item.price},00`, 'Ativo'])
  if (page === 'admin-orders') return orders.map((item) => [item.id, item.item, item.status])
  if (page === 'admin-reservations')
    return reservations.map((item) => [item.type, item.date, item.status])
  if (page === 'admin-attractions')
    return attractions.map((item) => [item.name, item.time, item.status])
  if (page === 'admin-clients')
    return [
      ['Marina Costa', 'Plano Família', 'Ativa'],
      ['Rafael Lima', 'Plano Individual', 'Ativa'],
      ['Ana Ribeiro', 'Visitante', 'Sem plano'],
    ]
  return []
}
