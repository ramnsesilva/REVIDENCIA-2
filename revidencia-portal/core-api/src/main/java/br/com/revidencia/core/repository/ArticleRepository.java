package br.com.revidencia.core.repository;

import br.com.revidencia.core.domain.Article;
import br.com.revidencia.core.domain.ArticleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ArticleRepository extends JpaRepository<Article, Long> {
    List<Article> findByStatusOrderByPublishedAtDesc(ArticleStatus status);
    List<Article> findByAuthorIdOrderByCreatedAtDesc(Long authorId);
    List<Article> findAllByOrderByCreatedAtDesc();
    Optional<Article> findBySlug(String slug);
}
