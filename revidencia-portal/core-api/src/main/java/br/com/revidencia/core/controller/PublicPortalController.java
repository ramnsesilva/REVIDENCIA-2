package br.com.revidencia.core.controller;

import br.com.revidencia.core.domain.Article;
import br.com.revidencia.core.domain.ArticleStatus;
import br.com.revidencia.core.domain.CollaborationProposal;
import br.com.revidencia.core.domain.User;
import br.com.revidencia.core.repository.ArticleRepository;
import br.com.revidencia.core.repository.CollaborationRepository;
import br.com.revidencia.core.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicPortalController {

    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;
    private final CollaborationRepository collaborationRepository;

    public PublicPortalController(ArticleRepository articleRepository,
                                  UserRepository userRepository,
                                  CollaborationRepository collaborationRepository) {
        this.articleRepository = articleRepository;
        this.userRepository = userRepository;
        this.collaborationRepository = collaborationRepository;
    }

    @GetMapping("/articles")
    public List<Article> getPublishedArticles(@RequestParam(required = false) String q) {
        List<Article> published = articleRepository.findByStatusOrderByPublishedAtDesc(ArticleStatus.PUBLISHED);
        if (q == null || q.isBlank()) {
            return published;
        }
        String term = q.toLowerCase();
        return published.stream()
                .filter(a -> a.getTitle().toLowerCase().contains(term)
                        || a.getCategory().toLowerCase().contains(term)
                        || (a.getExcerpt() != null && a.getExcerpt().toLowerCase().contains(term)))
                .toList();
    }

    @GetMapping("/articles/{slug}")
    public ResponseEntity<Article> getArticleBySlug(@PathVariable String slug) {
        return articleRepository.findBySlug(slug)
                .filter(a -> a.getStatus() == ArticleStatus.PUBLISHED)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/columnists")
    public List<User> getColumnists() {
        return userRepository.findAll().stream()
                .filter(User::isActive)
                .toList();
    }

    @PostMapping("/collaborate")
    public ResponseEntity<?> submitCollaboration(@RequestBody CollaborationProposal proposal) {
        if (proposal.getFullName() == null || proposal.getEmail() == null || proposal.getProposalSummary() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Nome, e-mail e resumo da proposta são obrigatórios."));
        }
        collaborationRepository.save(proposal);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Proposta de colaboração enviada com sucesso ao conselho editorial!"));
    }
}
