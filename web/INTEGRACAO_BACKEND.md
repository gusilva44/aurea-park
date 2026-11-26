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

## Rotas da API

Todas as respostas usam JSON e erros usam `{ "message": "..." }`. Rotas privadas exigem sessão autenticada (`HttpOnly`, `Secure`, `SameSite`) e autorização pelo proprietário do recurso. Senhas nunca são retornadas. QR codes são identificadores aleatórios assinados, persistidos no backend e resolvidos pelo endpoint de validação; não incluir dados pessoais no QR.

### Conta e sessão

| Método | Rota | Uso |
|---|---|---|
| POST | `/auth/register` | Cria conta com nome, e-mail, telefone e senha; em transação atribui plano `free` e cria Aurea ID/QR persistente; inicia sessão; retorna `{user, membership}`. |
| POST | `/auth/login` | E-mail e senha; cria sessão. |
| POST | `/auth/logout` | Revoga sessão e limpa cookie. |
| GET | `/auth/me` | Retorna `{user}` ou 401. |
| GET/PATCH | `/me` | Lê/atualiza perfil autenticado. |
| GET | `/me/card` | Dados da carteirinha e URL/dados do QR persistido. |
| GET | `/me/card.pdf` | PDF imprimível da carteirinha (Content-Type application/pdf). |

### Planos e catálogo

| Método | Rota | Uso |
|---|---|---|
| GET | `/plans` | Planos disponíveis, incluindo `free` gratuito padrão. |
| PUT | `/me/plan` | Troca para `{planId}`; registra assinatura/histórico e aplica regras de cobrança. |
| GET | `/products`, `/attractions` | Catálogo público. |

### Compras, ingressos e reservas

| Método | Rota | Uso |
|---|---|---|
| GET/POST | `/orders` | Lista pedidos do usuário / cria pedido de loja autenticado. POST valida estoque e preço no servidor e aceita `Idempotency-Key`. |
| POST | `/orders/:id/cancel` | Cancela pedido elegível; valida propriedade e estado, aplica estorno quando necessário. |
| GET/POST | `/tickets` | Lista ingressos do usuário / compra ingresso autenticado por data e tipo. Emite ticket com QR e código de barras únicos persistidos. |
| DELETE | `/tickets/:id` | Exclui/cancela ingresso elegível do próprio usuário e invalida QR/código. |
| POST | `/access-validations` | Corpo `{code}`; valida ingresso/carteirinha, validade, estado e uso; registra auditoria. |
| GET/POST | `/reservations` | Lista/cria reservas autenticadas. |
| GET | `/availability` | Consulta disponibilidade por recurso/data. |

### Operação complementar

`/dependents`, `/subscriptions`, `/benefits`, `/schedule`, `/notifications`, `/campaigns` e `/reports` ficam reservadas às integrações correspondentes; aplicar autorização por função e escopo. Todas as listas privadas filtram por usuário autenticado. Cancelamento e exclusão devem manter trilha de auditoria e cumprir retenção legal/LGPD.

## Respostas mínimas dos recursos

- Usuário: `{ id, name, email, phone, plan: { id, name }, membership: { id, qrCode, status } }`.
- Ingresso: `{ id, type, date, qty, status, qrCode, barcode }`.
- Pedido: `{ id, items, total, status, cancellationAllowed }`.

Em produção, códigos de QR/barra devem ser aleatórios, não sequenciais, armazenados de forma segura e validados exclusivamente no servidor. PDF é gerado com base na carteirinha persistida; gerar outro PDF não cria outro identificador.

O backend deve aplicar autorização por função, regras de capacidade/estoque no servidor, idempotência em pagamentos e LGPD (consentimento, minimização, auditoria e exclusão/anonimização quando aplicável).
