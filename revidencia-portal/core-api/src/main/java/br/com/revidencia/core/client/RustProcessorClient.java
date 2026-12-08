package br.com.revidencia.core.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class RustProcessorClient {

    private final RestClient restClient;

    public RustProcessorClient(@Value("${app.processor.url}") String processorUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(processorUrl)
                .build();
    }

    public record MarkdownRequest(String markdown) {}

    public record MarkdownResponse(
            @JsonProperty("sanitized_html") String sanitizedHtml,
            String excerpt,
            @JsonProperty("word_count") int wordCount,
            @JsonProperty("reading_time_minutes") int readingTimeMinutes
    ) {}

    public MarkdownResponse processMarkdown(String markdown) {
        try {
            return restClient.post()
                    .uri("/process-markdown")
                    .body(new MarkdownRequest(markdown))
                    .retrieve()
                    .body(MarkdownResponse.class);
        } catch (Exception ex) {
            // Fallback seguro caso o container Rust esteja reiniciando
            String escaped = markdown.replace("<", "&lt;").replace(">", "&gt;").replace("\n", "<br/>");
            String excerpt = markdown.length() > 200 ? markdown.substring(0, 197) + "..." : markdown;
            int words = markdown.split("\\s+").length;
            return new MarkdownResponse("<p>" + escaped + "</p>", excerpt, words, Math.max(1, words / 200));
        }
    }
}
