# Regras de Desenvolvimento - Fila de Atendimento em Tempo Real

## 🎯 Objetivo do Projeto

Este projeto tem como objetivo **estudar comunicação em tempo real no Laravel**, explorando:
- Ordem de eventos
- Consistência de estado
- Broadcast seletivo
- Separação clara de responsabilidades

**Foco**: Exercitar arquitetura correta, não escalar para produção.

---

## 🛠️ Stack Tecnológica

### Backend
- **Laravel 12**
- **PHP 8.2+**
- **Laravel Broadcasting** (WebSockets) - OBRIGATÓRIO para tempo real
- **Redis** (cache + broadcast driver)
- **MySQL** (persistência)
- **Mailpit** (desenvolvimento)

### Frontend
- **Inertia.js** - Para interação em tempo real
- **React** - Componentes frontend
- **Laravel Echo** - Cliente WebSocket
- **Vite** - Build tool

> Blade puro pode ser usado apenas para telas simples (layout base ou páginas estáticas). A interação em tempo real DEVE ser feita via **Inertia + React**.

### Infraestrutura Local
- **Docker Compose** (MySQL, Redis, Mailpit)
- **MinIO** (simulação S3 local)

---

## 🏗️ Princípios Arquiteturais

### Regras Fundamentais

1. **Backend é a fonte da verdade**
   - NUNCA calcular posição no frontend
   - Estado sempre vem do backend
   - Frontend apenas reage a eventos

2. **Controllers são finos**
   - Controllers NÃO contêm regras de negócio
   - Apenas chamam métodos do Service Layer
   - Validam entrada e retornam resposta

3. **Service Layer contém toda lógica de negócio**
   - Toda lógica da fila vive em `QueueService`
   - Services são testáveis e reutilizáveis
   - Services persistem dados antes de disparar eventos

4. **Eventos apenas comunicam mudanças**
   - Eventos NÃO alteram estado
   - Eventos são disparados APÓS persistência
   - Eventos são nomeados semanticamente

5. **Broadcast é seletivo**
   - NUNCA fazer broadcast global sem necessidade
   - Atendentes recebem em canal específico (`queue.attendants`)
   - Clientes recebem apenas em seu canal (`queue.client.{queueEntryId}`)
   - Evitar vazamento de informação e tráfego desnecessário

---

## 📦 Modelagem de Domínio

### Entidade Principal: QueueEntry

**Campos obrigatórios:**
- `id`
- `status` (enum: `waiting`, `in_progress`, `done`)
- `position` (int) - **SEMPRE calculado no backend**
- `created_at`
- `updated_at`

**Regras:**
- Posição NUNCA é calculada no frontend
- Posição é atualizada pelo `QueueService`
- Status segue fluxo: `waiting` → `in_progress` → `done`

---

## 🎯 Service Layer

### app/Services/QueueService.php

**Responsabilidades:**
- Inserir cliente na fila
- Calcular posição (sempre no backend)
- Reordenar fila quando necessário
- Avançar atendimento (chamar próximo)
- Finalizar atendimento

**Padrão de uso:**
```php
// Controller chama o service
$queueEntry = QueueService::joinQueue($data);

// Service persiste e dispara evento
QueueService::callNext();
```

**Regras:**
- Sempre persistir antes de disparar eventos
- Calcular posições de forma atômica
- Garantir consistência de estado

---

## 🎮 Controllers

### Estrutura

**Cliente:**
- `POST /queue/join` - Entrar na fila
- `GET /queue/status/{id}` - Consultar status atual

**Atendente:**
- `GET /attendant/dashboard` - Visualizar fila completa
- `POST /attendant/call-next` - Chamar próximo cliente
- `POST /attendant/finish/{id}` - Finalizar atendimento

**Regras:**
- Controllers NÃO contêm regras de negócio
- Usar Form Requests para validação
- Retornar respostas Inertia quando apropriado
- Usar Route Model Binding

---

## 📡 Eventos e Broadcasting

### Eventos de Domínio

1. **ClientJoinedQueue**
   - Disparado quando cliente entra na fila
   - Broadcast para atendentes (canal completo)

2. **QueueReordered**
   - Disparado quando fila é reordenada
   - Broadcast para atendentes

3. **NextClientCalled**
   - Disparado quando atendente chama próximo
   - Broadcast para atendentes + cliente específico

4. **ServiceFinished**
   - Disparado quando atendimento é finalizado
   - Broadcast para atendentes + cliente específico

### Canais de Broadcast

#### Canal do Atendente
- **Nome**: `queue.attendants`
- **Recebe**: Fila completa, atualizações globais
- **Uso**: Dashboard do atendente

#### Canal do Cliente
- **Nome**: `queue.client.{queueEntryId}`
- **Recebe**: Apenas eventos relacionados ao próprio atendimento
- **Uso**: Página de status do cliente

**Regras:**
- Sempre usar broadcast seletivo
- Nunca enviar dados desnecessários
- Garantir privacidade (cliente não vê outros clientes)

---

## ⚛️ Frontend com Inertia + React

### Páginas Principais

- `/queue/join` → Cliente entra na fila
- `/queue/status/{id}` → Cliente acompanha posição
- `/attendant/dashboard` → Atendente visualiza fila

### Comunicação em Tempo Real

**Padrão:**
```javascript
// Laravel Echo
Echo.channel('queue.attendants')
    .listen('QueueReordered', (e) => {
        // Atualizar estado
    });

Echo.private('queue.client.123')
    .listen('NextClientCalled', (e) => {
        // Atualizar estado do cliente
    });
```

**Regras:**
- Estado global mínimo
- Priorizar eventos como fonte de atualização
- Não manter estado duplicado
- Reagir a eventos, não fazer polling

---

## 📁 Estrutura de Pastas

```
app/
├── Models/
│   └── QueueEntry.php
├── Services/
│   └── QueueService.php
├── Events/
│   ├── ClientJoinedQueue.php
│   ├── QueueReordered.php
│   ├── NextClientCalled.php
│   └── ServiceFinished.php
├── Http/
│   └── Controllers/
│       ├── Client/
│       │   └── QueueController.php
│       └── Attendant/
│           └── DashboardController.php
resources/
├── js/
│   ├── Pages/
│   │   ├── Client/
│   │   │   ├── JoinQueue.jsx
│   │   │   └── QueueStatus.jsx
│   │   └── Attendant/
│   │       └── Dashboard.jsx
│   └── bootstrap.js (Laravel Echo config)
routes/
└── web.php
```

---

## ✅ Boas Práticas

### Código
- Seguir PSR-12
- Usar Laravel Pint para formatação
- Type hints e return types em todos os métodos
- DocBlocks para métodos públicos

### Eventos
- Eventos nomeados semanticamente
- Nenhuma lógica de negócio em eventos
- Broadcast apenas após persistência
- Testar eventos isoladamente

### Broadcasting
- Sempre usar canais privados quando apropriado
- Validar autorização nos canais
- Evitar broadcast desnecessário
- Testar canais de broadcast

### Frontend
- Componentes React funcionais
- Hooks para gerenciar estado
- Separar lógica de apresentação
- Usar Inertia para navegação

### Commits
- Commits pequenos e intencionais
- Mensagens descritivas
- Um commit por feature/fix

---

## 🧪 Testes

### Estratégia
- Testar Service Layer (lógica de negócio)
- Testar eventos e broadcasting
- Testar controllers (integração)
- Testar frontend (componentes React)

### Foco
- Funcionalidades críticas da fila
- Consistência de estado
- Ordem de eventos
- Broadcast seletivo

---

## 🚀 Comandos Úteis

- `composer dev` - Inicia servidor, queue, logs e Vite
- `php artisan test` - Executa testes
- `php artisan pint` - Formata código
- `npm run dev` - Inicia Vite em modo desenvolvimento
- `php artisan queue:work` - Processa filas
- `php artisan websockets:serve` - Servidor WebSocket (se necessário)

---

## ⚠️ Lembretes Importantes

1. **Posição sempre calculada no backend** - NUNCA no frontend
2. **Backend é fonte da verdade** - Estado sempre vem do servidor
3. **Broadcast seletivo** - Cada canal recebe apenas o necessário
4. **Eventos não alteram estado** - Apenas comunicam mudanças
5. **Controllers finos** - Lógica no Service Layer
6. **Tempo real = coerência** - Não é sobre velocidade, é sobre controle de estado

---

## 📝 Observações Finais

Este projeto serve como:
- Demonstração de comunicação em tempo real
- Exercício de arquitetura limpa no Laravel
- Referência técnica

**Prioridade**: Arquitetura correta > Performance de produção
