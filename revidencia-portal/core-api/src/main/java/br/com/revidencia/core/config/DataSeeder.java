package br.com.revidencia.core.config;

import br.com.revidencia.core.client.RustProcessorClient;
import br.com.revidencia.core.domain.Article;
import br.com.revidencia.core.domain.ArticleStatus;
import br.com.revidencia.core.domain.Role;
import br.com.revidencia.core.domain.User;
import br.com.revidencia.core.repository.ArticleRepository;
import br.com.revidencia.core.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ArticleRepository articleRepository;
    private final PasswordEncoder passwordEncoder;
    private final RustProcessorClient rustClient;

    public DataSeeder(UserRepository userRepository, ArticleRepository articleRepository,
                      PasswordEncoder passwordEncoder, RustProcessorClient rustClient) {
        this.userRepository = userRepository;
        this.articleRepository = articleRepository;
        this.passwordEncoder = passwordEncoder;
        this.rustClient = rustClient;
    }

    @Override
    public void run(String... args) {
        User admin = userRepository.findByEmail("admin@revidencia.com.br").orElseGet(() -> {
            User u = new User();
            u.setName("Conselho Editorial REVIDENCIA");
            u.setEmail("admin@revidencia.com.br");
            u.setPasswordHash(passwordEncoder.encode("Admin@123"));
            u.setRole(Role.ADMIN);
            u.setSpecialty("Metodologia Científica & Práticas Baseadas em Evidências");
            u.setBio("Coordenação editorial do portal REVIDENCIA.");
            return userRepository.save(u);
        });

        User columnist = userRepository.findByEmail("colunista@revidencia.com.br").orElseGet(() -> {
            User u = new User();
            u.setName("Dra. Clara Mendes");
            u.setEmail("colunista@revidencia.com.br");
            u.setPasswordHash(passwordEncoder.encode("Colunista@123"));
            u.setRole(Role.COLUMNIST);
            u.setSpecialty("Neuropsicologia & Ciência Cognitiva");
            u.setOrcid("0000-0002-1825-0097");
            u.setBio("Pesquisadora dedicada à tradução do conhecimento científico para a prática clínica e políticas públicas.");
            return userRepository.save(u);
        });

        if (articleRepository.count() == 0) {
            String md = """
                    # Por que a Prática Baseada em Evidências importa na saúde?
                    
                    A **Prática Baseada em Evidências (PBE)** integra três pilares fundamentais na tomada de decisão:
                    
                    1. **Melhor evidência científica disponível** (revisões sistemáticas, ensaios clínicos controlados);
                    2. **Expertise clínica** do profissional;
                    3. **Valores, preferências e contexto** da pessoa atendida.
                    
                    > "Sem evidências atuais, a prática corre o risco de se tornar rapidamente desatualizada."
                    
                    No portal **REVIDENCIA**, buscamos tornar artigos científicos acessíveis sem perder o rigor metodológico.
                    """;

            var processed = rustClient.processMarkdown(md);

            Article sample = new Article();
            sample.setTitle("Por que a Prática Baseada em Evidências importa na saúde?");
            sample.setSlug("por-que-a-pratica-baseada-em-evidencias-importa");
            sample.setCategory("Fundamentos da PBE");
            sample.setMarkdownContent(md);
            sample.setSanitizedHtml(processed.sanitizedHtml());
            sample.setExcerpt(processed.excerpt());
            sample.setWordCount(processed.wordCount());
            sample.setReadingTimeMinutes(processed.readingTimeMinutes());
            sample.setReferencesText("Sackett, D. L. et al. (1996). Evidence based medicine: what it is and what it isn't. BMJ, 312(7023), 71-72.");
            sample.setStatus(ArticleStatus.PUBLISHED);
            sample.setAuthor(columnist);
            sample.setPublishedAt(LocalDateTime.now());
            articleRepository.save(sample);
        }
    }
}
