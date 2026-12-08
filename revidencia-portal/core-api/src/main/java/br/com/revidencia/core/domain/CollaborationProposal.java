package br.com.revidencia.core.domain;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "collaboration_proposals")
public class CollaborationProposal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    private String institution;

    private String areaOfExpertise;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String proposalSummary;

    private boolean reviewed = false;

    private LocalDateTime submittedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getInstitution() { return institution; }
    public void setInstitution(String institution) { this.institution = institution; }
    public String getAreaOfExpertise() { return areaOfExpertise; }
    public void setAreaOfExpertise(String areaOfExpertise) { this.areaOfExpertise = areaOfExpertise; }
    public String getProposalSummary() { return proposalSummary; }
    public void setProposalSummary(String proposalSummary) { this.proposalSummary = proposalSummary; }
    public boolean isReviewed() { return reviewed; }
    public void setReviewed(boolean reviewed) { this.reviewed = reviewed; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
}
