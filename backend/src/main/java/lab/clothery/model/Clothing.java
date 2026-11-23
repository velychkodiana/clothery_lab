package lab.clothery.model;

import jakarta.persistence.*;

@Entity
public class Clothing {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User owner;
    @Column(nullable = false)
    private String name;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private Category category;
    /** Color name, detected by the client from the photo (editable). May be empty. */
    @Column(length = 30)
    private String color;
    private String imageFile;

    protected Clothing() {}
    public Clothing(User owner, String name, Category category, String color, String imageFile) {
        this.owner = owner; this.name = name; this.category = category;
        this.color = color; this.imageFile = imageFile;
    }
    public void update(String name, Category category, String color) {
        this.name = name; this.category = category; this.color = color;
    }
    public void setImageFile(String imageFile) { this.imageFile = imageFile; }

    public Long getId() { return id; }
    public User getOwner() { return owner; }
    public String getName() { return name; }
    public Category getCategory() { return category; }
    public String getColor() { return color; }
    public String getImageFile() { return imageFile; }
}
