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
        byte[] data = file.getBytes();
        if (!looksLikeImage(data)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is not a real image");
        String name = UUID.randomUUID() + ext;
        images.save(new StoredImage(name, file.getContentType(), data));
        return name;
    }

    /** The declared content type can be faked, so check the file's first bytes (JPEG, PNG, WebP). */
    private static boolean looksLikeImage(byte[] b) {
        if (b.length < 12) return false;
        boolean jpeg = (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8;
        boolean png = (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G';
        boolean webp = b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P';
        return jpeg || png || webp;
    }

    public void delete(String name) {
        if (name != null) images.deleteById(name);
    }
}