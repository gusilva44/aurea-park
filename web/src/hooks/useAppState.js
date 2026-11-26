import { useEffect, useMemo, useState } from 'react'
import { products as initialProducts } from '../data/mockData'
import { api } from '../services/api'

const initialPage = { public: 'home', client: 'dashboard', admin: 'admin-dashboard' }

export function useAppState() {
  const [mode, setMode] = useState('public'),
    [page, setPage] = useState('home')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [products, setProducts] = useState(initialProducts),
    [cart, setCart] = useState([])
  const [tickets, setTickets] = useState([]),
    [reservations, setReservations] = useState([])
  const [orders, setOrders] = useState([])
  const [plans, setPlans] = useState([])
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', plan: 'Gratuito' })
  const [modal, setModal] = useState(null),
    [toast, setToast] = useState('')
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart])
  const navigate = (nextPage, nextMode = mode) => {
    setMode(nextMode)
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const changeMode = (nextMode) => navigate(initialPage[nextMode], nextMode)
  const refreshAccount = async () => {
    const [account, ticketList, orderList, reservationList, planList] = await Promise.all([
      api.profile.get(), api.tickets.list(), api.orders.list(), api.reservations.list(), api.plans.list(),
    ])
    setUser(account)
    setProfile(account)
    setTickets(ticketList)
    setOrders(orderList)
    setReservations(reservationList)
    setPlans(planList)
    setMode('client')
    setPage('dashboard')
  }
  const signOut = async () => { await api.auth.logout(); setUser(null); setProfile({ name: '', email: '', plan: 'Gratuito' }); setMode('public'); setPage('home') }
  useEffect(() => { api.auth.me().then(async ({ user: current }) => { setUser(current); setProfile(current); const [t,o,r,p] = await Promise.all([api.tickets.list(),api.orders.list(),api.reservations.list(),api.plans.list()]); setTickets(t); setOrders(o); setReservations(r); setPlans(p); setMode('client'); setPage('dashboard') }).catch(() => {}).finally(() => setAuthLoading(false)) }, [])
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
    user, authLoading, plans, refreshAccount, signOut,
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
