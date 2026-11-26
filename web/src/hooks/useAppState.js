import { useMemo, useState } from 'react'
import { products as initialProducts } from '../data/mockData'

const initialPage = { public: 'home', client: 'dashboard', admin: 'admin-dashboard' }

export function useAppState() {
  const [mode, setMode] = useState('public'),
    [page, setPage] = useState('home')
  const [products, setProducts] = useState(initialProducts),
    [cart, setCart] = useState([])
  const [tickets, setTickets] = useState([]),
    [reservations, setReservations] = useState([])
  const [orders, setOrders] = useState([
    {
      id: 'AP-2048',
      item: 'Pedido demonstrativo',
      status: 'Aguardando retirada',
      code: 'RET-2048',
    },
  ])
  const [profile, setProfile] = useState({
    name: 'Marina Costa',
    email: 'marina@exemplo.com',
    phone: '(00) 00000-0000',
  })
  const [modal, setModal] = useState(null),
    [toast, setToast] = useState('')
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart])
  const navigate = (nextPage, nextMode = mode) => {
    setMode(nextMode)
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const changeMode = (nextMode) => navigate(initialPage[nextMode], nextMode)
  const notify = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3000)
  }
  const addCart = (product) => {
    setCart((items) =>
      items.some((item) => item.id === product.id)
        ? items.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item))
        : [...items, { ...product, qty: 1 }]
    )
    notify('Produto adicionado ao carrinho.')
  }
  return {
    mode,
    page,
    products,
    setProducts,
    cart,
    setCart,
    total,
    addCart,
    tickets,
    setTickets,
    reservations,
    setReservations,
    orders,
    setOrders,
    profile,
    setProfile,
    modal,
    setModal,
    toast,
    navigate,
    changeMode,
    notify,
  }
}
