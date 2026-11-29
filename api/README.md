# API — Aurea Park

Backend HTTP da plataforma Aurea Park. Ele autentica usuários, aplica regras de negócio, persiste os dados no MySQL e fornece endpoints para a aplicação web. A API roda separadamente do Vite e, por padrão, escuta na porta 3000.

## Stack

- Node.js com JavaScript ES Modules
- Express 5
- MySQL com mysql2/promise
- JWT em cookie HttpOnly e bcrypt para hash de senhas
- PDFKit e qrcode para documentos e códigos de acesso
- dotenv, cors e cookie-parser

## Estrutura

~~~text
api/
├── database/
│   ├── migrations/             # alterações SQL incrementais
│   └── schema.sql              # estrutura completa para nova instalação
└── src/
    ├── app.js                  # configuração e inicialização do Express
    ├── routes.js               # composição das rotas da API
    ├── assets/                 # arquivos usados na geração de documentos
    ├── controllers/            # traduzem HTTP em chamadas de serviço
    ├── db/connection.js        # pool de conexões MySQL
    ├── middlewares/
    │   ├── auth.js             # autenticação e autorização por papel
    │   └── errorHandler.js     # respostas de erro e rota inexistente
    ├── repositories/           # SQL e persistência
    ├── routes/                 # endpoints organizados por domínio
    ├── services/               # validação e regras de negócio
    └── utils/                  # erros da aplicação e PDFs
~~~

## Como uma rota é construída

~~~text
HTTP → routes/ → middleware → controllers/ → services/ → repositories/ → MySQL
                                  ↓
                         resposta JSON ou PDF
~~~

- **Routes** definem método, caminho e middlewares necessários.
- **Middlewares** verificam sessão e papel, ou tratam falhas.
- **Controllers** leem parâmetros e corpo HTTP e definem o status/resposta.
- **Services** validam dados e executam as regras do domínio.
- **Repositories** isolam consultas, transações e gravações no banco.

Ao adicionar um recurso, siga esse fluxo e mantenha consultas SQL nos repositórios. Regras que alteram várias tabelas devem usar transações, seguindo os serviços já existentes.

## Instalação e execução

Pré-requisitos: Node.js/npm e um servidor MySQL acessível.

~~~bash
cd api
npm ci
cp .env.example .env
~~~

Configure o arquivo `.env` local:

| Variável | Uso |
| --- | --- |
| PORT | Porta HTTP; padrão 3000. |
| DB_HOST | Host do MySQL. |
| DB_PORT | Porta do MySQL; opcional, padrão 3306. |
| DB_DATABASE | Banco; padrão aurea_park. |
| DB_USER / DB_PASSWORD | Credenciais MySQL da aplicação. |
| JWT_SECRET | Segredo privado usado para assinar e verificar a sessão. |
| SESSION_TTL | Duração aceita pelo JWT, por exemplo 7d; padrão 7d. |
| CORS_ORIGIN | Origem(ns) permitida(s); o padrão é http://localhost:3001. Mais de uma origem pode ser separada por vírgulas. |

O código usa `SESSION_TTL` para a validade do JWT. Embora `JWT_EXPIRES_IN` apareça no arquivo `.env.example`, essa variável não é lida atualmente pelo serviço de autenticação.

Para uma instalação nova, importe o schema com uma conta MySQL que tenha as permissões necessárias:

~~~bash
mysql -u root -p < database/schema.sql
~~~

Em seguida, use no .env da API credenciais apropriadas para o banco aurea_park e execute:

~~~bash
npm start
~~~

Não há recarga automática configurada no script de desenvolvimento. Para verificar se o servidor HTTP iniciou, consulte `GET http://localhost:3000/health`.

### Preparar o primeiro usuário de gestão

Novos cadastros recebem papel `cliente`, e o repositório não oferece uma senha administrativa padrão. Crie uma conta pela aplicação e atualize o papel do endereço de e-mail desejado em uma sessão privada e confiável do MySQL:

~~~sql
UPDATE users
SET role = 'gestao'
WHERE email = 'gestor@exemplo.com';
~~~

Substitua o endereço de exemplo pelo e-mail exato da conta criada e confirme que a alteração atingiu somente o usuário esperado. Restrinja essa ação à preparação do ambiente; nunca a disponibilize sem autenticação.

## Autenticação e autorização

- Cadastro e login emitem um JWT no cookie `session`, marcado `HttpOnly` e `SameSite=Lax`.
- Em produção, o cookie usa a opção Secure; portanto, sirva a aplicação por HTTPS.
- As rotas privadas aceitam também um token Bearer, além do cookie.
- Em cada requisição, a API recarrega o usuário e o papel atual do banco. Mudanças de papel passam a valer sem aguardar a expiração de um token antigo.
- `requireRole` restringe operações sensíveis ao papel exigido.

Papéis definidos no banco: cliente, operacao, atendimento e gestao. As rotas administrativas abaixo exigem gestao; a validação de acesso aceita operacao, atendimento ou gestao.

## Rotas disponíveis

Todas as respostas de erro usam JSON no formato `{ "message": "..." }`, salvo respostas sem conteúdo (`204`) e arquivos PDF.

| Método | Caminho | Acesso | Descrição |
| --- | --- | --- | --- |
| GET | /health | Público | Estado básico do servidor HTTP. |
| POST | /auth/register | Público | Cria conta de cliente, associação e sessão. |
| POST | /auth/login | Público | Inicia sessão. |
| POST | /auth/logout | Público | Limpa o cookie de sessão. |
| GET | /auth/me | Sessão | Restaura os dados do usuário autenticado. |
| GET, PATCH | /me | Sessão | Consulta e atualiza nome e telefone do perfil. |
| GET | /me/card | Sessão | Dados da carteirinha do usuário autenticado. |
| GET | /me/card.pdf | Sessão | PDF da carteirinha. |
| PUT | /me/plan | Sessão | Altera o plano da associação. |
| GET | /plans | Público | Lista planos ativos. |
| GET | /products | Público | Lista produtos ativos. |
| GET | /products/:id/image | Público | Imagem de produto. |
| GET | /attractions | Público | Lista atrações ativas. |
| GET | /attractions/:id/image | Público | Imagem da atração. |
| GET, POST | /orders | Sessão | Lista pedidos do cliente ou cria um pedido. |
| POST | /orders/:id/cancel | Sessão | Solicita cancelamento de pedido elegível do próprio usuário. |
| GET, POST | /tickets | Sessão | Lista ou emite ingressos para a conta autenticada. |
| GET | /tickets/:id/pdf | Sessão | PDF de um ingresso pertencente ao usuário. |
| DELETE | /tickets/:id | Sessão | Cancela ingresso elegível do próprio usuário. |
| GET, POST | /reservations | Sessão | Lista ou solicita reservas da conta autenticada. |
| GET | /availability | Sessão | Consulta disponibilidade por recurso e data. |
| GET, PATCH | /notifications e /notifications/:id/read | Sessão | Lista notificações e marca uma como lida. |
| POST | /access-validations | Operacao, atendimento ou gestao | Valida QR/código de acesso e atualiza o ingresso quando aplicável. |

### Gestão (/admin)

Todas as rotas abaixo exigem sessão válida e papel gestao.

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | /admin/dashboard | Indicadores calculados a partir dos registros da aplicação. |
| GET | /admin/users | Lista usuários e associações. |
| PATCH | /admin/users/:id | Atualiza dados do usuário/associação. |
| PATCH | /admin/users/:id/role | Altera o papel de um usuário. |
| GET | /admin/orders | Consulta pedidos. |
| PATCH | /admin/orders/:id/status | Atualiza o estado de um pedido. |
| GET | /admin/reservations | Consulta reservas. |
| PATCH | /admin/reservations/:id/status | Atualiza o estado de uma reserva. |
| GET | /admin/tickets | Consulta ingressos. |
| GET, POST | /admin/plans | Lista ou cria planos. |
| PATCH, DELETE | /admin/plans/:id | Atualiza ou tenta excluir um plano; planos associados não podem ser removidos. |
| POST | /admin/notifications/broadcast | Envia uma notificação a todos os usuários. |
| POST | /admin/products | Cadastra produto. |
| POST | /admin/attractions | Cadastra atração. |

## Formatos de escrita mais usados

Criação de pedido:

~~~json
{
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
~~~

O servidor consulta preço e estoque no banco; não confia em valores enviados pelo navegador. `POST /orders` também aceita o cabeçalho `Idempotency-Key` para evitar duplicar um pedido ao repetir a mesma solicitação.

Criação de ingresso:

~~~json
{
  "type": "Visitante",
  "date": "2026-12-20",
  "qty": 1
}
~~~

Solicitação de reserva:

~~~json
{
  "resourceType": "chale",
  "resourceId": 1,
  "reservedFor": "2026-12-20T15:00:00"
}
~~~

## Banco, schema e migrações

- `database/schema.sql` cria o banco `aurea_park`, as tabelas e dados iniciais de planos, produtos e atrações. É a referência para um banco novo.
- `database/migrations/` contém scripts SQL históricos e não há runner automático ou tabela de controle de migrações.
- Antes de aplicar migrações em um banco existente, faça backup e verifique quais colunas/tabelas já existem.
- Há sobreposição entre 001_catalog_images.sql e 002_attraction_description.sql: ambos adicionam attractions.description. Não execute os dois cegamente em sequência.
- O schema inclui dados demonstrativos. Atualize conteúdo, preços e disponibilidade para refletirem a operação real antes de produção.

Usuários são criados como cliente. Não há senha padrão, cobrança integrada ou configuração automática de uma conta gestora. Pedidos e seus estados são registros da aplicação; integre e valide o provedor de pagamento separadamente antes de considerar um pedido como pagamento real.

## Scripts

| Comando | Função |
| --- | --- |
| npm start | Inicia src/app.js. |
| npm test | Ainda é um placeholder que termina com erro; não há testes automatizados configurados. |

Para obter os comandos e a arquitetura do cliente web, consulte [web/README.md](../web/README.md).
