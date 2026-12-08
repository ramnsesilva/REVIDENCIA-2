package br.com.revidencia.core.controller;

import br.com.revidencia.core.client.RustProcessorClient;
import br.com.revidencia.core.domain.*;
import br.com.revidencia.core.repository.ArticleRepository;
import br.com.revidencia.core.repository.CollaborationRepository;
import br.com.revidencia.core.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminEditorialController {

    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;
    private final CollaborationRepository collaborationRepository;
    private final RustProcessorClient rustClient;
    private final PasswordEncoder passwordEncoder;

    public AdminEditorialController(ArticleRepository articleRepository,
                                    UserRepository userRepository,
                                    CollaborationRepository collaborationRepository,
                                    RustProcessorClient rustClient,
                                    PasswordEncoder passwordEncoder) {
        this.articleRepository = articleRepository;
        this.userRepository = userRepository;
        this.collaborationRepository = collaborationRepository;
        this.rustClient = rustClient;
        this.passwordEncoder = passwordEncoder;
    }

    public record ArticlePayload(
            String title,
            String category,
            String markdownContent,
            String referencesText,
            boolean submitForReview
    ) {}

    public record CreateColumnistRequest(
            String name,
            String email,
            String password,
            Role role,
            String specialty,
            String bio,
            String orcid
    ) {}

    @GetMapping("/articles")
    public List<Article> listArticlesForWorkspace(@AuthenticationPrincipal User currentUser) {
        if (currentUser.getRole() == Role.COLUMNIST) {
            return articleRepository.findByAuthorIdOrderByCreatedAtDesc(currentUser.getId());
        }
        return articleRepository.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/articles")
    public ResponseEntity<Article> createArticle(
            @AuthenticationPrincipal User currentUser,
            @RequestBody ArticlePayload payload) {

        var processed = rustClient.processMarkdown(payload.markdownContent());

        Article article = new Article();
        article.setTitle(payload.title());
        article.setSlug(generateUniqueSlug(payload.title()));
        article.setCategory(payload.category() != null ? payload.category() : "Divulgação Científica");
        article.setMarkdownContent(payload.markdownContent());
        article.setSanitizedHtml(processed.sanitizedHtml());
        article.setExcerpt(processed.excerpt());
        article.setWordCount(processed.wordCount());
        article.setReadingTimeMinutes(processed.readingTimeMinutes());
        article.setReferencesText(payload.referencesText());
        article.setAuthor(currentUser);
        article.setStatus(payload.submitForReview() ? ArticleStatus.IN_REVIEW : ArticleStatus.DRAFT);

        return ResponseEntity.status(HttpStatus.CREATED).body(articleRepository.save(article));
    }

    @PutMapping("/articles/{id}")
    public ResponseEntity<?> updateArticle(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser,
            @RequestBody ArticlePayload payload) {

        return articleRepository.findById(id).<ResponseEntity<?>>map(article -> {
            if (currentUser.getRole() == Role.COLUMNIST && !article.getAuthor().getId().equals(currentUser.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Você só pode editar seus próprios textos."));
            }
            var processed = rustClient.processMarkdown(payload.markdownContent());
            article.setTitle(payload.title());
            article.setCategory(payload.category());
            article.setMarkdownContent(payload.markdownContent());
            article.setSanitizedHtml(processed.sanitizedHtml());
            article.setExcerpt(processed.excerpt());
            article.setWordCount(processed.wordCount());
            article.setReadingTimeMinutes(processed.readingTimeMinutes());
            article.setReferencesText(payload.referencesText());
            article.setUpdatedAt(LocalDateTime.now());
            if (payload.submitForReview() && article.getStatus() == ArticleStatus.DRAFT) {
                article.setStatus(ArticleStatus.IN_REVIEW);
            }
            return ResponseEntity.ok(articleRepository.save(article));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/articles/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'EDITOR')")
    public ResponseEntity<?> changeArticleStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        ArticleStatus newStatus = ArticleStatus.valueOf(body.get("status"));
        return articleRepository.findById(id).<ResponseEntity<?>>map(article -> {
            article.setStatus(newStatus);
            article.setUpdatedAt(LocalDateTime.now());
            if (newStatus == ArticleStatus.PUBLISHED && article.getPublishedAt() == null) {
                article.setPublishedAt(LocalDateTime.now());
            }
            return ResponseEntity.ok(articleRepository.save(article));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> listUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createColumnist(@RequestBody CreateColumnistRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Já existe um usuário com este e-mail."));
        }
        User u = new User();
        u.setName(req.name());
        u.setEmail(req.email());
        u.setPasswordHash(passwordEncoder.encode(req.password()));
        u.setRole(req.role() != null ? req.role() : Role.COLUMNIST);
        u.setSpecialty(req.specialty());
        u.setBio(req.bio());
        u.setOrcid(req.orcid());
        return ResponseEntity.status(HttpStatus.CREATED).body(userRepository.save(u));
    }

    @GetMapping("/collaborations")
    @PreAuthorize("hasAnyRole('ADMIN', 'EDITOR')")
    public List<CollaborationProposal> listCollaborations() {
        return collaborationRepository.findAllByOrderBySubmittedAtDesc();
    }

    private String generateUniqueSlug(String title) {
        String normalized = Normalizer.normalize(title, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (articleRepository.findBySlug(normalized).isPresent()) {
            return normalized + "-" + System.currentTimeMillis() % 10000;
        }
        return normalized;
    }
}
