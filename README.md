# Aurea Park

Plataforma web para organizar a experiência de clientes e a operação do Aurea Park. O projeto reúne uma interface pública, uma área autenticada para clientes e um painel administrativo conectado a uma API e a um banco MySQL.

Este repositório contém o frontend e o backend em aplicações Node independentes. Para conhecer os detalhes de cada uma, consulte também [API](api/README.md) e [Web](web/README.md).

## O que a aplicação oferece

- Apresentação pública do parque, atrações e planos, com catálogo de produtos na área do cliente.
- Cadastro, login e sessão autenticada por cookie.
- Área do cliente com perfil, associação Aurea ID e carteirinha com QR Code em cinco categorias: Jovem, Individual, Família, Premium Individual e Premium Família.
- Consulta e emissão de ingressos, incluindo PDF com QR Code.
- Loja, carrinho e criação de pedidos.
- Solicitação e acompanhamento de reservas.
- Área administrativa para consultar indicadores, clientes, pedidos, ingressos, reservas, equipe, planos, produtos e atrações.
- Validação de ingressos e carteirinhas por leitura de QR Code, com verificação no servidor.
- Envio de notificações para os usuários pela área de gestão.

O que depende de integração externa deve ser configurado antes de uma operação real. Em particular, a API cria pedidos, mas este repositório não configura um provedor de pagamento; a criação do pedido não representa uma cobrança confirmada.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Interface | React 19, Vite 8, Sass |
| Ícones e leitura de QR Code | lucide-react, qrcode.react, @zxing/browser |
| API | Node.js, Express 5, JavaScript ES Modules |
| Banco de dados | MySQL, mysql2 |
| Autenticação | JWT, cookie HttpOnly, bcrypt |
| Documentos | PDFKit e QR Code |

## Organização do repositório

~~~text
.
├── api/
│   ├── database/
│   │   ├── migrations/       # alterações incrementais do banco
│   │   └── schema.sql        # schema de referência para instalação nova
│   ├── src/
│   │   ├── assets/           # arquivos usados pela API
│   │   ├── controllers/      # entrada e resposta HTTP
│   │   ├── db/               # conexão e pool MySQL
│   │   ├── middlewares/      # autenticação, autorização e erros
│   │   ├── repositories/     # consultas e persistência
│   │   ├── routes/           # rotas por domínio
│   │   ├── services/         # regras de negócio
│   │   └── utils/            # erros e geração de PDF
│   ├── .env.example
│   └── package.json
├── web/
│   ├── public/               # arquivos públicos do Vite
│   ├── src/
│   │   ├── assets/           # logos e mascote
│   │   ├── components/       # layout, ícones e componentes visuais
│   │   ├── data/             # dados iniciais e menus
│   │   ├── hooks/            # estado compartilhado da aplicação
│   │   ├── pages/            # telas públicas, de cliente e gestão
│   │   ├── scss/             # estilos globais
│   │   ├── services/         # integração HTTP com a API
│   │   └── utils/             # formatadores de campos
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
~~~

## Como as partes se comunicam

~~~text
Navegador (Vite :3001)
  └── web/src/services/api.js
        └── API Express (:3000)
              ├── rotas e middlewares
              ├── controllers → services → repositories
              └── MySQL
~~~

O frontend envia as chamadas à API com credentials: include, para que o navegador inclua o cookie de sessão. O backend verifica a sessão e a permissão antes de atender recursos privados. A API também é responsável por conferir valores e estoque ao criar pedidos, emitir códigos de acesso e gerar PDFs.

## Requisitos

- Node.js e npm compatíveis com as versões atuais de Vite e Express deste projeto.
- MySQL disponível para o backend.
- Navegador moderno para executar a aplicação web.

## Inicialização local

### 1. Preparar o banco e a API

Em um terminal:

~~~bash
cd api
npm ci
cp .env.example .env
~~~

Edite o arquivo .env da pasta api/ com os dados do seu MySQL e uma chave privada forte em JWT_SECRET. Não compartilhe nem versione esse arquivo.

Para uma base nova, importe o schema atual usando uma conta MySQL administrativa:

~~~bash
mysql -u root -p < database/schema.sql
~~~

Depois, configure no .env uma conta MySQL apropriada para a aplicação. Inicie a API:

~~~bash
npm start
~~~

Por padrão, a API fica em http://localhost:3000; GET /health retorna o estado básico do servidor.

O schema inclui planos, produtos e atrações de exemplo para desenvolvimento. Revise preços, descrições, imagens, regras e disponibilidade antes de usar o sistema com clientes reais.

### 2. Preparar o frontend

Em outro terminal:

~~~bash
cd web
npm ci
npm run dev
~~~

O Vite inicia em http://localhost:3001 e usa essa porta sem tentar escolher outra. A origem padrão da API é http://localhost:3000. Se a API estiver em outro endereço, configure VITE_API_URL no ambiente do Vite. A origem também deve estar permitida em CORS_ORIGIN na API.

Os detalhes de configuração, comandos, telas e organização estão em [web/README.md](web/README.md).

## Banco de dados e migrações

api/database/schema.sql representa o schema de referência atual para uma instalação nova. A pasta api/database/migrations/ contém alterações feitas ao longo do desenvolvimento, não um comando de migração automática: antes de aplicar arquivos a uma base existente, faça backup, confira quais alterações já estão presentes e aplique somente o que falta.

Há sobreposição entre 001_catalog_images.sql e 002_attraction_description.sql: ambos adicionam a coluna description a attractions. Portanto, não execute cegamente todos os arquivos em sequência. Leia a documentação da [API](api/README.md) e verifique a estrutura real do banco antes de migrar.

## Primeiro acesso administrativo

O cadastro público cria usuários com o papel cliente; não há credenciais de administrador padrão. Para preparar a primeira conta de gestão em desenvolvimento, crie a conta pela aplicação e altere o papel do endereço de e-mail correto em uma sessão administrativa e segura do MySQL. O procedimento detalhado está no README da API. Não exponha credenciais nem disponibilize essa operação pela interface pública.

## Antes de produção

- Use HTTPS e uma origem HTTPS em CORS_ORIGIN e VITE_API_URL.
- Configure segredo JWT exclusivo, credenciais MySQL de privilégio mínimo, backups e acesso restrito ao banco.
- Substitua conteúdo e imagens de exemplo pelos dados autorizados e reais do parque.
- Configure e teste um provedor de pagamento antes de anunciar compras online como pagas.
- Planeje e teste as migrações em uma cópia do banco antes de atualizar produção.

## Comandos úteis

~~~bash
# API
cd api && npm start

# Interface em desenvolvimento
cd web && npm run dev

# Verificar a compilação da interface
cd web && npm run build

# Verificar regras de lint da interface
cd web && npm run lint
~~~

O script npm test da API ainda é apenas um placeholder; não há suíte de testes automatizados configurada no backend neste momento.
