# 📡 Fila de Atendimento em Tempo Real

## 1. Visão Geral

Este projeto tem como objetivo estudar **comunicação em tempo real no Laravel**, explorando conceitos como:

* Ordem de eventos
* Consistência de estado
* Broadcast seletivo
* Separação clara de responsabilidades

O sistema simula uma **fila de atendimento**, onde:

* Clientes entram na fila e acompanham sua posição em tempo real
* Atendentes visualizam e controlam a fila completa ao vivo

O foco não é escalar para produção, mas sim **exercitar arquitetura correta**, seguindo padrões nativos do Laravel.

---

## 2. Stack Tecnológica

### Backend

* Laravel 12
* PHP 8.2+
* Laravel Broadcasting (WebSockets)
* Redis (cache + broadcast driver)
* MySQL (persistência)
* Mailpit (ambiente de desenvolvimento)

### Frontend

* Inertia.js
* React

> Blade puro pode ser utilizado para telas simples (ex: layout base ou páginas estáticas), mas a interação em tempo real será feita via **Inertia + React**.

### Infraestrutura (Local)

* Docker Compose
* Serviços:

  * MySQL
  * Redis
  * Mailpit

---

## 3. Arquitetura Geral

### Princípios adotados

* Backend é a **fonte da verdade**
* Controllers são finos
* Regras de negócio vivem na **Service Layer**
* Eventos apenas comunicam mudanças (não alteram estado)
* Broadcast é **seletivo**, nunca global sem necessidade

---

## 4. Modelagem de Domínio

### Entidade principal: QueueEntry

Representa um cliente na fila.

Campos principais:

* `id`
* `status` (`waiting`, `in_progress`, `done`)
* `position` (int)
* `created_at`
* `updated_at`

> A posição **nunca** é calculada no frontend.

---

## 5. Service Layer

### app/Services/QueueService.php

Responsável por **toda a lógica da fila**.

Responsabilidades:

* Inserir cliente na fila
* Calcular posição
* Reordenar fila
* Avançar atendimento
* Finalizar atendimento

Controllers apenas chamam métodos do serviço.

---

## 6. Controllers

### Cliente

* Entrar na fila
* Consultar status atual

### Atendente

* Visualizar fila completa
* Chamar próximo cliente
* Finalizar atendimento

Controllers não contêm regras de negócio.

---

## 7. Eventos e Broadcasting

### Eventos de domínio

* `ClientJoinedQueue`
* `QueueReordered`
* `NextClientCalled`
* `ServiceFinished`

### Canais

#### Canal do Atendente

* Recebe a fila completa
* Atualizações globais da fila

Exemplo:

* `queue.attendants`

#### Canal do Cliente

* Recebe apenas eventos relacionados ao próprio atendimento

Exemplo:

* `queue.client.{queueEntryId}`

> Esse modelo evita vazamento de informação e tráfego desnecessário.

---

## 8. Frontend com Inertia + React

### Páginas principais

* `/queue/join` → Cliente entra na fila
* `/queue/status` → Cliente acompanha posição
* `/attendant/dashboard` → Atendente visualiza fila

### Comunicação em tempo real

* Laravel Echo
* Escuta de eventos específicos por canal

Estado global mínimo, priorizando eventos como fonte de atualização.

---

## 9. Docker Compose (Infra Local)

Serviços previstos:

* MySQL
* Redis
* Mailpit

O Laravel roda fora do container ou via Sail customizado.

> O Redis será usado tanto para cache quanto para broadcasting.

---

## 10. Armazenamento S3 (Local)

Para simular S3 localmente, será utilizado **MinIO**, totalmente compatível com o driver S3 do Laravel.

### Por que MinIO?

* Compatível com AWS S3 API
* Suporte nativo no Laravel (`filesystem.s3`)
* Fácil integração com Docker

### Configuração

* Driver: `s3`
* Endpoint: MinIO local
* Uso via `Storage::disk('s3')`

> O Laravel Sail já possui suporte e exemplos prontos para MinIO.

---

## 11. Estrutura de Pastas

```
app/
 ├── Models/
 │   └── QueueEntry.php
 ├── Services/
 │   └── QueueService.php
 ├── Events/
 ├── Http/
 │   └── Controllers/
resources/
 ├── js/
 │   └── Pages/
 │       ├── Client/
 │       └── Attendant/
routes/
 └── web.php
```

---

## 12. Boas Práticas Aplicadas

* Eventos nomeados semanticamente
* Nenhuma lógica de negócio em eventos
* Broadcast apenas após persistência
* Commit pequenos e intencionais

---

## 13. Objetivo do Projeto

Este projeto não busca ser um produto final, mas sim:

* Demonstrar domínio de comunicação em tempo real
* Exercitar arquitetura limpa no Laravel
* Servir como referência técnica no GitHub

Tempo real aqui não é sobre velocidade, é sobre **coerência e controle de estado**.
