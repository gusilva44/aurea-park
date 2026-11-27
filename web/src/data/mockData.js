export const menu = {
  public: [
    ['home', 'Início', 'House'],
    ['park', 'O parque', 'Trees'],
    ['attractions', 'Atrações', 'FerrisWheel'],
    ['schedule', 'Programação', 'CalendarDays'],
    ['plans', 'Planos', 'Crown'],
    ['tickets', 'Ingressos', 'Ticket'],
    ['lodging', 'Chalés', 'BedDouble'],
    ['shop', 'Loja', 'ShoppingBag'],
    ['faq', 'Dúvidas', 'CircleHelp'],
  ],

  client: [
    ['dashboard', 'Meu painel', 'LayoutDashboard'],
    ['profile', 'Meu perfil', 'UserRound'],
    ['family', 'Minha família', 'Users'],
    ['plans', 'Planos e assinatura', 'Crown'],
    ['wallet', 'Aurea ID', 'Wallet'],
    ['tickets', 'Ingressos', 'Ticket'],
    ['shop', 'Loja e pedidos', 'ShoppingBag'],
    ['reservations', 'Reservas', 'CalendarCheck'],
    ['benefits', 'Benefícios', 'Gift'],
    ['notifications', 'Notificações', 'Bell'],
  ],

  admin: [
    ['admin-dashboard', 'Visão geral', 'LayoutDashboard'],
    ['admin-clients', 'Clientes e associados', 'Users'],
    ['admin-plans', 'Planos e benefícios', 'Crown'],
    ['admin-products', 'Produtos e loja', 'Package'],
    ['admin-orders', 'Pedidos', 'ShoppingCart'],
    ['admin-access', 'Ingressos e acessos', 'ScanLine'],
    ['admin-reservations', 'Reservas', 'CalendarCheck'],
    ['admin-attractions', 'Atrações', 'FerrisWheel'],
    ['admin-comms', 'Comunicações', 'MessageSquare'],
    ['admin-users', 'Equipe e permissões', 'ShieldCheck'],
    ['admin-reports', 'Relatórios', 'ChartNoAxesCombined'],
  ],
}

export const products = [
  { id: 1, name: 'Garrafa reutilizável', category: 'Acessórios', price: 29, icon: 'Bottle' },
  { id: 2, name: 'Camiseta Aurea Park', category: 'Institucional', price: 49, icon: 'Shirt' },
  { id: 3, name: 'Lanche do parque', category: 'Alimentos', price: 24, icon: 'Sandwich' },
  { id: 4, name: 'Suco natural', category: 'Bebidas', price: 12, icon: 'CupSoda' },
]

export const attractions = [
  { name: 'Montanha-russa', type: 'Aventura', status: 'Operando', time: '10h às 18h' },
  { name: 'Parque aquático', type: 'Água', status: 'Operando', time: '9h às 17h' },
  { name: 'Espaço natureza', type: 'Natureza', status: 'Operando', time: '8h às 18h' },
]
