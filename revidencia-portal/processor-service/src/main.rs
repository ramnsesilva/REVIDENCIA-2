use axum::{
    routing::{get, post},
    Json, Router,
};
use pulldown_cmark::{html, Options, Parser};
use serde::{Deserialize, Serialize};
use std::net::SocketAddr;
use tower_http::cors::CorsLayer;
use tracing_subscriber;

#[derive(Deserialize)]
struct ProcessMarkdownRequest {
    markdown: String,
}

#[derive(Serialize)]
struct ProcessMarkdownResponse {
    sanitized_html: String,
    excerpt: String,
    word_count: usize,
    reading_time_minutes: usize,
}

#[derive(Serialize)]
struct HealthResponse {
    status: String,
    service: String,
}

async fn health() -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "UP".to_string(),
        service: "revidencia-rust-processor".to_string(),
    })
}

async fn process_markdown(
    Json(payload): Json<ProcessMarkdownRequest>,
) -> Json<ProcessMarkdownResponse> {
    let mut options = Options::empty();
    options.insert(Options::ENABLE_STRIKETHROUGH);
    options.insert(Options::ENABLE_TABLES);
    options.insert(Options::ENABLE_FOOTNOTES);
    options.insert(Options::ENABLE_TASKLISTS);

    let parser = Parser::new_ext(&payload.markdown, options);
    let mut raw_html = String::new();
    html::push_html(&mut raw_html, parser);

    // Sanitização segura contra XSS mantendo tags científicas/editoriais
    let sanitized_html = ammonia::clean(&raw_html);

    // Contagem de palavras e tempo estimado de leitura (200 palavras/min)
    let words: Vec<&str> = payload.markdown.split_whitespace().collect();
    let word_count = words.len();
    let reading_time_minutes = std::cmp::max(1, (word_count + 199) / 200);

    // Extração limpa de resumo (excerpt)
    let plain_excerpt: String = payload
        .markdown
        .lines()
        .filter(|line| !line.trim().starts_with('#') && !line.trim().is_empty())
        .collect::<Vec<&str>>()
        .join(" ");

    let excerpt = if plain_excerpt.chars().count() > 220 {
        let truncated: String = plain_excerpt.chars().take(217).collect();
        format!("{}...", truncated.trim())
    } else {
        plain_excerpt
    };

    Json(ProcessMarkdownResponse {
        sanitized_html,
        excerpt,
        word_count,
        reading_time_minutes,
    })
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let app = Router::new()
        .route("/health", get(health))
        .route("/process-markdown", post(process_markdown))
        .layer(CorsLayer::permissive());

    let port: u16 = std::env::var("PORT")
        .unwrap_or_else(|_| "8081".to_string())
        .parse()
        .expect("PORT inválido");

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    tracing::info!("Rust Processor Service rodando em {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
