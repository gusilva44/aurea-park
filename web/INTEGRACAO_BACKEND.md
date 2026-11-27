# Integração com backend

Defina `VITE_API_URL` para a origem da API (por padrão, `http://localhost:3000`). A camada de comunicação está em `src/services/api.js`. Ela envia cookies de sessão com `credentials: 'include'`.

## Convenções

- Respostas de recursos usam JSON; erros usam `{ "message": "..." }`.
- Rotas privadas exigem sessão por cookie `HttpOnly`, `Secure` em produção e `SameSite=Lax`.
- Todos os dados privados são filtrados pelo usuário autenticado. A validação de acesso exige o perfil `operacao`, `atendimento` ou `gestao`.
- Senhas nunca são retornadas. QR codes e códigos de barras são aleatórios, persistidos e validados no servidor.
- `POST /orders` aceita o cabeçalho `Idempotency-Key`.

## Rotas implementadas

| Método | Rota                  | Consumidor no frontend          | Uso                                                                                                                       |
| ------ | --------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/health`             | —                               | Sinalização de disponibilidade da API.                                                                                    |
| POST   | `/auth/register`      | autenticação                    | Cria usuário, associação no plano `free`, Aurea ID e sessão. Retorna `{ user, membership }`.                              |
| POST   | `/auth/login`         | autenticação                    | Inicia sessão.                                                                                                            |
| POST   | `/auth/logout`        | `useAppState.signOut`           | Limpa a sessão.                                                                                                           |
| GET    | `/auth/me`            | inicialização de `useAppState`  | Retorna `{ user }` para restaurar sessão.                                                                                 |
| GET    | `/me`                 | `useAppState.refreshAccount`    | Perfil autenticado, plano e associação.                                                                                   |
| PATCH  | `/me`                 | página Meu perfil               | Atualiza `name` e `phone`. O e-mail não é alterável por esta rota.                                                        |
| GET    | `/me/card`            | página Aurea ID                 | Retorna os dados persistidos e o QR exclusivo da associação autenticada.                                                  |
| GET    | `/me/card.pdf`        | disponível para download        | Retorna o PDF da carteirinha.                                                                                             |
| PUT    | `/me/plan`            | página Planos                   | Troca o plano com `{ "planId": number }` e registra assinatura.                                                           |
| GET    | `/plans`              | página Planos / carga inicial   | Lista planos ativos.                                                                                                      |
| GET    | `/products`           | página Loja / carga inicial     | Lista produtos ativos.                                                                                                    |
| GET    | `/attractions`        | página Atrações / carga inicial | Lista atrações ativas.                                                                                                    |
| GET    | `/orders`             | estado da conta                 | Lista pedidos do usuário.                                                                                                 |
| POST   | `/orders`             | carrinho da Loja                | Cria pedido com `{ "items": [{ "productId": number, "quantity": number }] }`; preço e estoque são calculados no servidor. |
| POST   | `/orders/:id/cancel`  | serviço disponível              | Cancela pedido elegível do próprio usuário.                                                                               |
| GET    | `/tickets`            | página Ingressos                | Lista ingressos do usuário.                                                                                               |
| POST   | `/tickets`            | formulário de ingresso          | Cria ingresso com `{ "type": string, "date": "YYYY-MM-DD", "qty": number }`.                                              |
| DELETE | `/tickets/:id`        | serviço disponível              | Cancela ingresso válido do próprio usuário.                                                                               |
| GET    | `/reservations`       | página Reservas                 | Lista reservas do usuário.                                                                                                |
| POST   | `/reservations`       | formulário de reserva           | Cria reserva com `{ "resourceType": string, "resourceId": number, "reservedFor": string }`.                               |
| GET    | `/availability`       | serviço disponível              | Consulta ocupação com `resourceType`, `resourceId` e `date`.                                                              |
| POST   | `/access-validations` | operação                        | Valida `{ "code": string }`, registra auditoria e consome o ingresso quando aplicável.                                    |

### Formatos mínimos

```json
{
  "user": {
    "id": 1,
    "name": "Nome",
    "email": "nome@exemplo.com",
    "phone": "",
    "plan": { "id": 1, "name": "Aurea Livre" },
    "membership": { "id": 1, "qrCode": "uuid", "status": "active" }
  }
}
```

```json
{
  "id": 1,
  "type": "Visitante",
  "date": "2026-12-20",
  "qty": 1,
  "status": "valid",
  "qrCode": "uuid",
  "barcode": "uuid"
}
```

## Pontos do frontend ainda sem API

Estas telas continuam demonstrativas porque não há modelo de dados nem rota correspondente. Elas devem ser implementadas antes de trocar seus dados estáticos por chamadas reais.

| Área do frontend     | Rotas propostas                                                                                                                   | Observação                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Minha família        | `GET/POST /dependents`, `PATCH/DELETE /dependents/:id`                                                                            | Dependentes vinculados à associação, com consentimento e trilha LGPD.                           |
| Benefícios           | `GET /benefits`, `GET /me/benefits`                                                                                               | Catálogo e elegibilidade calculada pelo plano.                                                  |
| Notificações         | `GET /notifications`, `PATCH /notifications/:id/read`                                                                             | Substitui os avisos estáticos e permite marcar leitura.                                         |
| Programação          | `GET /schedule`                                                                                                                   | Horários e eventos exibidos nas páginas públicas.                                               |
| Chalés e recursos    | `GET /resources`, `GET /resources/:id/availability`                                                                               | Permite escolher um recurso real em vez de IDs fixos no formulário de reserva.                  |
| Reserva operacional  | `PATCH /reservations/:id`, `POST /reservations/:id/cancel`, `POST /reservations/:id/check-in`, `POST /reservations/:id/incidents` | Alteração, cancelamento, check-in e ocorrências.                                                |
| Carrinho e pagamento | `GET/PUT/DELETE /cart`, `POST /payments`, `GET /pickup-points`                                                                    | O carrinho atual fica no navegador e o pedido é criado diretamente.                             |
| Administração        | `/admin/users`, `/admin/products`, `/admin/orders`, `/admin/reservations`, `/admin/reports`, `/campaigns`                         | As telas administrativas atuais usam dados demonstrativos; todas exigem autorização por função. |

## Situação da interface

O frontend já consome catálogo, planos, perfil, carteirinha, pedidos, ingressos e reservas pelas rotas acima. Benefícios, notificações, família, programação e painéis administrativos permanecem explicitamente conceituais até que as rotas propostas sejam implementadas.

## Dados iniciais

O schema cria o plano `free` e inclui dados iniciais para os planos Individual e Família, quatro produtos e três atrações. Os inserts são condicionais, portanto podem ser executados novamente sem duplicar esses registros.
