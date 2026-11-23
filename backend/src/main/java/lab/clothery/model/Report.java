package lab.clothery.model;

import jakarta.persistence.*;
import java.time.Instant;

/** A user's complaint about a shared outfit. One report per user per outfit. */
@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"outfit_id", "reporter_id"}))
public class Report {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Outfit outfit;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User reporter;
    @Column(length = 200)
    private String reason;
    private Instant createdAt = Instant.now();

    protected Report() {}
    public Report(Outfit outfit, User reporter, String reason) {
        this.outfit = outfit; this.reporter = reporter; this.reason = reason;
    }
    public Long getId() { return id; }
    public Outfit getOutfit() { return outfit; }
    public User getReporter() { return reporter; }
    public String getReason() { return reason; }
}
