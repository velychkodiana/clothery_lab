package lab.clothery.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

/** An uploaded photo, kept in the database so it survives redeploys of the server. */
@Entity
public class StoredImage {
    @Id
    private String name;

    @Column(nullable = false)
    private String contentType;

    @Column(nullable = false, length = 6_000_000)
    private byte[] data;

    protected StoredImage() {}

    public StoredImage(String name, String contentType, byte[] data) {
        this.name = name;
        this.contentType = contentType;
        this.data = data;
    }

    public String getContentType() { return contentType; }
    public byte[] getData() { return data; }
}