# Web — Aurea Park

Aplicação de página única (SPA) do Aurea Park, construída com React e Vite. Reúne a navegação pública, as telas de clientes autenticados e a interface de gestão. A persistência e as regras de negócio são fornecidas pela [API](../api/README.md).

## Stack

- React 19 e JavaScript com ES Modules
- Vite 8 para desenvolvimento e build
- Sass/SCSS para estilos
- lucide-react para ícones
- qrcode.react para exibir QR Codes
- @zxing/browser para leitura de QR Code pela câmera do navegador
- Fetch API centralizada em um serviço próprio para comunicação com o backend

## Estrutura

~~~text
web/
├── public/                    # arquivos servidos sem processamento
├── index.html                 # documento HTML inicial
├── vite.config.js             # Vite, plugin React e porta de desenvolvimento
└── src/
    ├── main.jsx               # montagem do React e estilos globais
    ├── assets/                # logo e mascote
    ├── components/
    │   ├── AppLayout.jsx      # navegação e estrutura da aplicação
    │   ├── icons.jsx          # adaptador de ícones
    │   └── ui.jsx             # componentes visuais reutilizáveis
    ├── data/
    │   └── mockData.js        # menus e catálogo inicial demonstrativo
    ├── hooks/
    │   └── useAppState.js     # sessão, navegação e estado compartilhado
    ├── pages/
    │   ├── App.jsx            # composição do layout e estado
    │   ├── PageRouter.jsx     # seleção de tela por modo e identificador
    │   ├── PublicPages.jsx    # início e conteúdo público
    │   ├── AuthPage.jsx       # login e cadastro
    │   ├── ClientPages.jsx    # telas do cliente
    │   └── AdminPages.jsx     # telas administrativas
    ├── services/
    │   └── api.js             # base URL, fetch, cookies e operações HTTP
    ├── scss/
    │   └── index.scss         # estilos globais e responsivos
    └── utils/
        └── inputFormatters.js # formatação de telefone e campos
~~~

## Navegação e estado

Não há roteamento por URL: o estado global controla um modo (público, cliente ou administração) e um identificador de tela. O App combina o hook useAppState, o AppLayout e o PageRouter. Para incluir uma página, em geral:

1. Crie ou atualize o componente na área adequada em pages/.
2. Registre a tela em PageRouter.jsx.
3. Se ela deve aparecer na navegação, atualize o menu em data/mockData.js.
4. Se exigir dados ou ações compartilhadas, conecte o estado e as chamadas em useAppState.js e services/api.js.
5. Adicione ou ajuste estilos em scss/index.scss.

As telas do cliente ficam em ClientPages.jsx; as telas da administração são selecionadas em AdminPages.jsx. O layout e os menus ficam em AppLayout.jsx.

## Comunicação com a API

O módulo `src/services/api.js` centraliza a origem e as chamadas HTTP. Por padrão, usa `http://localhost:3000`; todas as requisições incluem `credentials: include` para transmitir o cookie de sessão. Configure outra origem criando `web/.env.local`:

~~~env
VITE_API_URL=http://localhost:3000
~~~

Variáveis expostas ao Vite precisam do prefixo `VITE_`. Se a URL da API mudar, ajuste também `CORS_ORIGIN` no backend. Consulte [api/README.md](../api/README.md) para as rotas, papéis e configuração do servidor.

Quando a resposta HTTP não for bem-sucedida, o serviço lança um erro com a mensagem retornada pela API. Os componentes apresentam essa mensagem ao usuário.

## Telas e funcionalidades

### Área pública

- Início, apresentação do parque, atrações, programação, dúvidas e planos.
- A lista de atrações e os planos ativos são carregados da API; imagens de catálogo podem vir da API.
- Textos institucionais e imagens ilustrativas em PublicPages.jsx são conteúdo inicial de demonstração, aguardando a história, informações oficiais e mídia aprovadas do parque.

### Área do cliente

- Cadastro, login, painel, perfil, planos, loja/carrinho, pedidos, ingressos, reservas, Aurea ID e notificações.
- Ao carregar, a interface tenta restaurar a sessão e atualizar os dados da conta pela API.
- Pedidos, ingressos, reservas, perfil, assinatura e notificações são enviados ou consultados no backend.
- O carrinho é mantido no estado da página e enviado à API na finalização; não é um carrinho persistido em conta antes da criação do pedido.
- A carteirinha é exibida na tela, tem visual definido pelo plano (Jovem, Individual, Família, Premium Individual ou Premium Família), pode ser impressa pelo navegador e tem uma rota de PDF autenticada no backend.
- Benefícios e algumas informações institucionais ainda contêm conteúdo demonstrativo. A seção de família não possui fluxo de dependentes conectado ao backend.

### Administração

- Painel com indicadores, clientes e associados, planos, catálogo, pedidos, ingressos/acessos, reservas, atrações, equipe, comunicações e relatórios resumidos.
- As telas administrativas consultam a API; o backend exige papel gestao para operações de administração.
- O envio de comunicação em massa chama a rota administrativa de broadcast de notificações.
- A leitura pela câmera precisa de permissão do navegador e contexto seguro; em geral, use localhost no desenvolvimento e HTTPS em produção.

## Instalação e comandos

Pré-requisito: Node.js/npm compatíveis com Vite 8.

~~~bash
cd web
npm ci
npm run dev
~~~

O servidor de desenvolvimento inicia em `http://localhost:3001`. A porta é estrita: se já estiver ocupada, o Vite informa o erro em vez de escolher outra. A API padrão deve estar ativa em `http://localhost:3000` e permitir a origem `http://localhost:3001` em `CORS_ORIGIN`.

| Comando | Função |
| --- | --- |
| npm run dev | Inicia o servidor Vite com recarga durante o desenvolvimento. |
| npm run build | Gera os arquivos de produção em dist/. |
| npm run preview | Serve localmente o build gerado para conferência. |
| npm run lint | Executa ESLint nos arquivos do frontend. |
| npm run format | Formata os arquivos com Prettier. |
| npm run format:check | Verifica o formato sem editar arquivos. |

Para preparar o backend e o banco, siga o guia de [instalação da API](../api/README.md).

## Dados de exemplo

data/mockData.js contém menus e dados iniciais de catálogo usados durante a inicialização da interface. O banco também é populado com alguns registros de exemplo pelo schema. Use os cadastros da área administrativa e o banco para configurar os dados operacionais; substitua textos e imagens ilustrativos pelos materiais oficiais antes de publicar.

Não coloque segredos no frontend: qualquer variável `VITE_` é incorporada aos arquivos públicos do build. Senhas, segredos JWT e credenciais do banco pertencem somente à configuração privada do backend.
