# 📡 Fila de Atendimento em Tempo Real

Sistema de fila de atendimento com comunicação em tempo real desenvolvido em Laravel, demonstrando conceitos de broadcasting, eventos e arquitetura limpa.

## 📋 Sobre o Projeto

Este projeto tem como objetivo **estudar comunicação em tempo real no Laravel**, explorando conceitos fundamentais como:

- **Ordem de eventos** - Garantir que eventos sejam processados na sequência correta
- **Consistência de estado** - Backend como fonte única da verdade
- **Broadcast seletivo** - Enviar eventos apenas para quem precisa recebê-los
- **Separação de responsabilidades** - Arquitetura limpa com Service Layer

O sistema simula uma **fila de atendimento** onde:
- 👤 **Clientes** entram na fila e acompanham sua posição em tempo real
- 👨‍💼 **Atendentes** visualizam e controlam a fila completa ao vivo

> **Nota**: Este projeto não busca escalar para produção, mas sim exercitar arquitetura correta seguindo padrões nativos do Laravel.

## 🛠️ Stack Tecnológica

### Backend
- **Laravel 12** - Framework PHP
- **PHP 8.2+** - Linguagem de programação
- **Laravel Broadcasting** - Sistema de broadcasting nativo
- **Redis** - Cache e driver de broadcasting
- **MySQL 8.0** - Banco de dados
- **Mailpit** - Servidor de email para desenvolvimento

### Frontend
- **Inertia.js** - Integração SPA sem API
- **React 18** - Biblioteca JavaScript
- **Laravel Echo** - Cliente WebSocket
- **Pusher.js** - Driver de broadcasting
- **Tailwind CSS** - Framework CSS
- **Vite** - Build tool

### Infraestrutura
- **Docker Compose** - Orquestração de containers
- **MinIO** - Simulação S3 local

## 📦 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **PHP 8.2+** com extensões: `pdo_mysql`, `mbstring`, `xml`, `curl`, `zip`
- **Composer** - Gerenciador de dependências PHP
- **Node.js 18+** e **NPM** - Gerenciador de pacotes JavaScript
- **Docker** e **Docker Compose** - Para serviços de infraestrutura
- **Git** - Controle de versão

## 🚀 Como Executar Localmente

### 1. Clone o repositório

```bash
git clone https://github.com/ccaioadriano/fila-atendimento-tempo-real.git
cd fila-atendimento-tempo-real
```

### 2. Instale as dependências

```bash
# Dependências PHP
composer install

# Dependências Node.js
npm install
```

> **Nota**: Se encontrar erro de permissão do npm, execute:
> ```bash
> sudo chown -R $(whoami) ~/.npm
> npm install
> ```

### 3. Configure o ambiente

```bash
# Copie o arquivo de exemplo
cp .env.example .env

# Gere a chave da aplicação
php artisan key:generate
```

O arquivo `.env.example` já está configurado com os valores padrão para os serviços Docker. Se necessário, ajuste as configurações no arquivo `.env`.

### 4. Inicie os containers Docker

```bash
# Iniciar todos os serviços (MySQL, Redis, Mailpit, MinIO)
docker-compose up -d

# Verificar se os containers estão rodando
docker-compose ps
```

**Serviços disponíveis:**
- 🗄️ **MySQL**: `localhost:3306`
- 🔴 **Redis**: `localhost:6379`
- 📧 **Mailpit** (Web UI): `http://localhost:8025`
- 📦 **MinIO** (Console): `http://localhost:9001`
  - Usuário: `minioadmin`
  - Senha: `minioadmin`

### 5. Execute as migrations

```bash
php artisan migrate
```

### 6. Inicie o servidor de desenvolvimento

O projeto possui um script que inicia todos os serviços necessários:

```bash
composer dev
```

Este comando inicia automaticamente:
- 🌐 Servidor Laravel (`php artisan serve`)
- 🔄 Queue worker (`php artisan queue:listen`)
- 📊 Logs em tempo real (`php artisan pail`)
- ⚡ Vite dev server (`npm run dev`)

### 7. Acesse a aplicação

- 🏠 **Aplicação**: `http://localhost:8000`
- 👤 **Cliente - Entrar na fila**: `http://localhost:8000/queue/join`
- 👨‍💼 **Atendente - Dashboard**: `http://localhost:8000/attendant/dashboard`
- 📧 **Mailpit**: `http://localhost:8025`

## 📁 Estrutura do Projeto

```
app/
├── Events/                    # Eventos de domínio
│   ├── ClientJoinedQueue.php
│   ├── QueueReordered.php
│   ├── NextClientCalled.php
│   └── ServiceFinished.php
├── Http/
│   ├── Controllers/
│   │   ├── Client/
│   │   │   └── QueueController.php
│   │   └── Attendant/
│   │       └── DashboardController.php
│   └── Middleware/
│       └── HandleInertiaRequests.php
├── Models/
│   └── QueueEntry.php         # Model principal da fila
└── Services/
    └── QueueService.php       # Lógica de negócio da fila

resources/
├── js/
│   ├── Pages/
│   │   ├── Client/
│   │   │   ├── JoinQueue.jsx
│   │   │   └── QueueStatus.jsx
│   │   └── Attendant/
│   │       └── Dashboard.jsx
│   ├── app.js
│   └── bootstrap.js
└── views/
    └── app.blade.php          # Root template Inertia

routes/
└── web.php                    # Rotas da aplicação

database/
└── migrations/
    └── *_create_queue_entries_table.php
```

## 🎯 Funcionalidades

### Para Clientes
- ✅ Entrar na fila de atendimento
- ✅ Acompanhar posição na fila em tempo real
- ✅ Receber notificações quando for chamado
- ✅ Visualizar status do atendimento

### Para Atendentes
- ✅ Visualizar fila completa em tempo real
- ✅ Chamar próximo cliente da fila
- ✅ Finalizar atendimento
- ✅ Receber atualizações automáticas da fila

### Fluxo de Eventos

```
Cliente entra na fila
    ↓
QueueService.joinQueue()
    ↓
Persiste no banco
    ↓
Dispara ClientJoinedQueue
    ↓
Broadcast para:
  - queue.attendants (atendentes)
  - queue.client.{id} (cliente específico)
```

## 📡 Eventos e Broadcasting

### Eventos de Domínio

| Evento | Descrição | Canais |
|--------|-----------|--------|
| `ClientJoinedQueue` | Cliente entrou na fila | `queue.attendants`, `queue.client.{id}` |
| `QueueReordered` | Fila foi reordenada | `queue.attendants` |
| `NextClientCalled` | Próximo cliente foi chamado | `queue.attendants`, `queue.client.{id}` |
| `ServiceFinished` | Atendimento finalizado | `queue.attendants`, `queue.client.{id}` |

### Canais de Broadcast

- **`queue.attendants`** - Canal público para atendentes
- **`queue.client.{id}`** - Canal privado para cada cliente

## 🧪 Comandos Úteis

### Desenvolvimento

```bash
# Iniciar servidor de desenvolvimento (tudo de uma vez)
composer dev

# Apenas servidor Laravel
php artisan serve

# Apenas Vite
npm run dev

# Build de produção
npm run build
```

### Docker

```bash
# Iniciar containers
docker-compose up -d

# Parar containers
docker-compose down

# Ver logs
docker-compose logs -f

# Reconstruir containers (remove volumes)
docker-compose down -v
docker-compose up -d
```

### Laravel

```bash
# Executar migrations
php artisan migrate

# Rollback migrations
php artisan migrate:rollback

# Limpar cache
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# Executar testes
php artisan test

# Formatar código
php artisan pint
```

### Queue

```bash
# Processar filas
php artisan queue:work

# Ver falhas
php artisan queue:failed
```

## 🐛 Troubleshooting

### Erro de conexão com MySQL

```bash
# Verificar se o container está rodando
docker-compose ps mysql

# Ver logs do MySQL
docker-compose logs mysql

# Aguarde alguns segundos após iniciar os containers
```

### Erro de conexão com Redis

```bash
# Verificar se o Redis está rodando
docker-compose ps redis

# Testar conexão
redis-cli ping
```

### Erro ao instalar dependências NPM

```bash
# Corrigir permissões
sudo chown -R $(whoami) ~/.npm

# Ou usar flag legacy
npm install --legacy-peer-deps
```

### Porta já em uso

- Altere as portas no `docker-compose.yml` ou `.env`
- Ou pare o serviço que está usando a porta

### Erro de permissão no storage

```bash
# Dar permissão de escrita
chmod -R 775 storage bootstrap/cache
```

## 📚 Documentação Adicional

- [Documentação do Laravel](https://laravel.com/docs)
- [Documentação do Inertia.js](https://inertiajs.com)
- [Documentação do Laravel Broadcasting](https://laravel.com/docs/broadcasting)
- [Documentação do React](https://react.dev)

## 🎓 Objetivo do Projeto

Este projeto serve como:

- 📖 **Demonstração** de comunicação em tempo real no Laravel
- 🏗️ **Exercício** de arquitetura limpa
- 📚 **Referência técnica** para estudos

> **Tempo real aqui não é sobre velocidade, é sobre coerência e controle de estado.**

## 📝 Licença

Este projeto é open source e está disponível sob a [licença MIT](LICENSE).

## 👥 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

---

Desenvolvido com ❤️ usando Laravel e React
