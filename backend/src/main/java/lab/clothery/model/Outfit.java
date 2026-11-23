package lab.clothery.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Outfit {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User owner;
    @Column(nullable = false)
    private String name;
    @ManyToMany(fetch = FetchType.EAGER)
    private List<Clothing> items = new ArrayList<>();
    /** Which season the outfit is meant for (ANY = all year). */
    @Enumerated(EnumType.STRING) @Column(length = 20)
    private Season season = Season.ANY;
    /** Published to the community feed by its owner. */
    private Boolean shared = false;
    /** Removed from the feed by a moderator. */
    private Boolean hidden = false;

    protected Outfit() {}
    public Outfit(User owner, String name, List<Clothing> items, Season season) {
        this.owner = owner; this.name = name; this.items = items; this.season = season;
    }
    public Long getId() { return id; }
    public User getOwner() { return owner; }
    public String getName() { return name; }
    public List<Clothing> getItems() { return items; }
    public Season getSeason() { return season == null ? Season.ANY : season; }
    public boolean isShared() { return Boolean.TRUE.equals(shared); }
    public void setShared(boolean shared) { this.shared = shared; }
    public boolean isHidden() { return Boolean.TRUE.equals(hidden); }
    public void setHidden(boolean hidden) { this.hidden = hidden; }
}
