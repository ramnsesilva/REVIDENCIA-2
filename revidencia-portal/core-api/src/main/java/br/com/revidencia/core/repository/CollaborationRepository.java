package br.com.revidencia.core.repository;

import br.com.revidencia.core.domain.CollaborationProposal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CollaborationRepository extends JpaRepository<CollaborationProposal, Long> {
    List<CollaborationProposal> findAllByOrderBySubmittedAtDesc();
}
