# Integração com backend

Configure `VITE_API_URL` no ambiente para apontar para a API. A camada inicial de chamadas está em `src/services/api.js`.

## Domínios necessários

- Autenticação e autorização: login, renovação/revogação de sessão e perfis `cliente`, `operação`, `atendimento` e `gestão`.
- Pessoas e associação: perfil, dependentes, planos, assinaturas, benefícios e carteirinha/Aurea ID.
- Catálogo do parque: atrações, horários, programação, chalés, atividades e disponibilidade.
- Comercial: produtos, estoque, carrinho, pedidos, pagamentos e pontos/janelas de retirada.
- Visitação: tipos de ingresso, capacidade por data, emissão de QR code e validação de acesso.
- Reservas: consulta de disponibilidade, criação, alteração, cancelamento, check-in e ocorrências.
- Comunicação e operação: notificações, campanhas, usuários internos, permissões, auditoria e relatórios.

## Rotas sugeridas

`/auth`, `/me`, `/users`, `/dependents`, `/plans`, `/subscriptions`, `/benefits`, `/products`, `/orders`, `/tickets`, `/access-validations`, `/reservations`, `/availability`, `/attractions`, `/schedule`, `/notifications`, `/campaigns` e `/reports`.

O backend deve aplicar autorização por função, regras de capacidade/estoque no servidor, idempotência em pagamentos e LGPD (consentimento, minimização, auditoria e exclusão/anonimização quando aplicável).
