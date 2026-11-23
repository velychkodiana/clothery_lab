package lab.clothery.web;

import lab.clothery.model.StoredImage;
import lab.clothery.repo.ImageRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

/** Stores uploaded photos in the database (see ImageController for serving them). */
@Service
public class FileStorage {
    private static final Map<String, String> ALLOWED = Map.of(
            "image/jpeg", ".jpg", "image/png", ".png", "image/webp", ".webp");
    private final ImageRepo images;

    public FileStorage(ImageRepo images) { this.images = images; }

    /** Saves an image under a random name. Returns null when no file was sent. */
    public String save(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) return null;
        String ext = ALLOWED.get(file.getContentType());
        if (ext == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG or WebP images");
        String name = UUID.randomUUID() + ext;
        images.save(new StoredImage(name, file.getContentType(), file.getBytes()));
        return name;
    }

    public void delete(String name) {
        if (name != null) images.deleteById(name);
    }
}