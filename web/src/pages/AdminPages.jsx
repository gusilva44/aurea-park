import { attractions } from '../data/mockData'
import { Button, Card, EmptyState, ListRow, PageHeader } from '../components/ui'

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

export function AdminPage({ page, products, setProducts, orders, reservations, navigate, notify }) {
  if (page === 'admin-dashboard')
    return <AdminDashboard orders={orders} reservations={reservations} navigate={navigate} />
  if (page === 'admin-reports') return <ReportsPage />
  const rows = getRows(page, { products, orders, reservations })
  return (
    <>
      <PageHeader
        admin
        title={titles[page]}
        text="Gestão demonstrativa; controles reais dependem da API e das permissões do backend."
        action={
          page === 'admin-products' ? (
            <Button
              onClick={() => {
                setProducts((items) => [
                  ...items,
                  {
                    id: Date.now(),
                    name: 'Novo produto',
                    category: 'Institucional',
                    price: 0,
                    icon: '◉',
                  },
                ])
                notify('Produto demonstrativo criado.')
              }}
            >
              + Novo produto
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
function getRows(page, { products, orders, reservations }) {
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
