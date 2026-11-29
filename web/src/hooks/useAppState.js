import { useCallback, useEffect, useMemo, useState } from 'react'
import { attractions as initialAttractions, products as initialProducts } from '../data/mockData'
import { api } from '../services/api'

const initialPage = { public: 'home', client: 'dashboard', admin: 'admin-dashboard' }
const emptyProfile = { name: '', email: '', phone: '', plan: null }
const protectedPages = new Set([
  'dashboard',
  'shop',
  'tickets',
  'reservations',
  'lodging',
  'profile',
  'wallet',
  'benefits',
  'notifications',
  'family',
])

export function useAppState() {
  const [mode, setMode] = useState('public')
  const [page, setPage] = useState('home')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [products, setProducts] = useState(initialProducts)
  const [attractions, setAttractions] = useState(initialAttractions)
  const [cart, setCart] = useState([])
  const [tickets, setTickets] = useState([])
  const [reservations, setReservations] = useState([])
  const [orders, setOrders] = useState([])
  const [plans, setPlans] = useState([])
  const [notifications, setNotifications] = useState([])
  const [profile, setProfile] = useState(emptyProfile)
  const [membershipCard, setMembershipCard] = useState(null)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const total = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0),
    [cart]
  )

  const navigate = (nextPage, nextMode = mode) => {
    const needsSession = protectedPages.has(nextPage)
    if (needsSession && !user) {
      setMode('public')
      setPage('auth')
      setToast('Entre ou crie uma conta para continuar.')
      return
    }
    if (nextMode === 'admin' && user?.role !== 'gestao') {
      setMode(user ? 'client' : 'public')
      setPage(user ? 'dashboard' : 'auth')
      setToast('Sua conta não tem permissão para acessar a administração.')
      return
    }
    if (needsSession && nextMode === 'public') nextMode = 'client'
    setMode(nextMode)
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const changeMode = (nextMode) => navigate(initialPage[nextMode], nextMode)
  const loadCatalog = async () => {
    const [productList, attractionList, planList] = await Promise.all([
      api.catalog.products(),
      api.catalog.attractions(),
      api.plans.list(),
    ])
    setProducts(productList)
    setAttractions(attractionList)
    setPlans(planList)
  }
  const refreshAccount = async () => {
    const [account, card, ticketList, orderList, reservationList, planList, notificationList] = await Promise.all([
      api.profile.get(),
      api.profile.card(),
      api.tickets.list(),
      api.orders.list(),
      api.reservations.list(),
      api.plans.list(),
      api.notifications.list(),
    ])
    setUser(account)
    setProfile(account)
    setMembershipCard(card)
    setTickets(ticketList)
    setOrders(orderList)
    setReservations(reservationList)
    setPlans(planList)
    setNotifications(notificationList)
    setMode('client')
    setPage('dashboard')
  }
  const updateProfile = async (data) => {
    const account = await api.profile.update(data)
    setUser(account)
    setProfile(account)
    return account
  }
  const signOut = async () => {
    await api.auth.logout().catch(() => {})
    setUser(null)
    setProfile(emptyProfile)
    setMembershipCard(null)
    setMode('public')
    setPage('home')
    setCart([])
    setTickets([])
    setOrders([])
    setReservations([])
    setNotifications([])
    setModal(null)
  }
  const signIn = async (credentials) => {
    await api.auth.login(credentials)
    await refreshAccount()
  }
  const signUp = async (data) => {
    await api.auth.register(data)
    await refreshAccount()
  }
  const notify = useCallback((message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3000)
  }, [])
  const addCart = (product) => {
    const stock = Number(product.stock)
    setCart((items) => {
      const current = items.find((item) => item.id === product.id)
      if (Number.isFinite(stock) && stock <= (current?.qty || 0)) {
        notify('Você já adicionou a quantidade disponível deste produto.')
        return items
      }
      return current
        ? items.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item))
        : [...items, { ...product, qty: 1 }]
    })
    if (!cart.some((item) => item.id === product.id && Number.isFinite(stock) && stock <= item.qty))
      notify('Produto adicionado ao carrinho.')
  }

  useEffect(() => {
    const catalogTimer = window.setTimeout(() => loadCatalog().catch(() => {}), 0)
    api.auth
      .me()
      .then(() => refreshAccount())
      .catch(() => {})
      .finally(() => setAuthLoading(false))
    return () => window.clearTimeout(catalogTimer)
  }, [])

  return {
    mode,
    user,
    authLoading,
    plans,
    notifications,
    setNotifications,
    refreshAccount,
    signIn,
    signUp,
    signOut,
    page,
    products,
    setProducts,
    attractions,
    setAttractions,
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
    updateProfile,
    membershipCard,
    modal,
    setModal,
    toast,
    navigate,
    changeMode,
    notify,
  }
}
