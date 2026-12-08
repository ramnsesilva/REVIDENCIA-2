# REVIDENCIA — Portal de Divulgação Científica (Full-Stack Multi-Serviço)

Arquitetura completa do portal **REVIDENCIA** com suporte a divulgação científica, espaço de colunistas, submissões públicas ("Colabore") e painel administrativo (`/admin`).

## Stack Tecnológica
- **Front-end:** TypeScript, React 18, Vite, React Router, Nginx (Multi-stage Docker)
- **Core API (CMS & Auth):** Java 21, Spring Boot 3.3, Spring Security (JWT), Spring Data JPA, PostgreSQL
- **Processor Service (Alta Performance):** Rust (Axum 0.7), Pulldown-Cmark + Ammonia (sanitização HTML), cálculo de tempo de leitura e extração de metadados
- **Infraestrutura:** Docker & Docker Compose com rede isolada

## Como Executar

1. Certifique-se de ter **Docker** e **Docker Compose** instalados.
2. Na raiz do projeto (`revidencia-portal/`), execute:
```bash
docker compose up --build -d
```
3. Acesse os serviços:
- **Portal Front-end:** http://localhost:3000
- **Painel Admin / Colunista:** http://localhost:3000/admin
- **Core API (Spring Boot):** http://localhost:8080/api/articles
- **Processor Service (Rust):** http://localhost:8081/health

## Credenciais Iniciais (Criadas automaticamente no startup)
- **E-mail Admin:** `admin@revidencia.com.br`
- **Senha:** `Admin@123`
- **E-mail Colunista:** `colunista@revidencia.com.br`
- **Senha:** `Colunista@123`
