export const products = [
  { id: 1, name: 'Garrafa reutilizável', category: 'Acessórios', price: 29, icon: '◒' },
  { id: 2, name: 'Camiseta Aurea Park', category: 'Institucional', price: 49, icon: '♧' },
  { id: 3, name: 'Lanche do parque', category: 'Alimentos', price: 24, icon: '◉' },
  { id: 4, name: 'Suco natural', category: 'Bebidas', price: 12, icon: '◌' },
]

export const attractions = [
  { name: 'Montanha-russa', type: 'Aventura', status: 'Operando', time: '10h às 18h' },
  { name: 'Parque aquático', type: 'Água', status: 'Operando', time: '9h às 17h' },
  { name: 'Espaço natureza', type: 'Natureza', status: 'Operando', time: '8h às 18h' },
]

export const menu = {
  public: [
    ['home', 'Início'],
    ['park', 'O parque'],
    ['attractions', 'Atrações'],
    ['schedule', 'Programação'],
    ['plans', 'Planos'],
    ['tickets', 'Ingressos'],
    ['lodging', 'Chalés'],
    ['shop', 'Loja'],
    ['faq', 'Dúvidas'],
  ],
  client: [
    ['dashboard', 'Meu painel'],
    ['profile', 'Meu perfil'],
    ['family', 'Minha família'],
    ['plans', 'Planos e assinatura'],
    ['wallet', 'Aurea ID'],
    ['tickets', 'Ingressos'],
    ['shop', 'Loja e pedidos'],
    ['reservations', 'Reservas'],
    ['benefits', 'Benefícios'],
    ['notifications', 'Notificações'],
  ],
  admin: [
    ['admin-dashboard', 'Visão geral'],
    ['admin-clients', 'Clientes e associados'],
    ['admin-plans', 'Planos e benefícios'],
    ['admin-products', 'Produtos e loja'],
    ['admin-orders', 'Pedidos'],
    ['admin-access', 'Ingressos e acessos'],
    ['admin-reservations', 'Reservas'],
    ['admin-attractions', 'Atrações'],
    ['admin-comms', 'Comunicações'],
    ['admin-users', 'Equipe e permissões'],
    ['admin-reports', 'Relatórios'],
  ],
}
