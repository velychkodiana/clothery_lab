package lab.clothery.web;

import lab.clothery.repo.ImageRepo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.URLConnection;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.TimeUnit;

/** Serves photos at /uploads/<name>. File names are random UUIDs, so they never change and can be cached. */
@RestController
public class ImageController {
    private final ImageRepo images;
    private final Path legacyDir;

    public ImageController(ImageRepo images, @Value("${app.upload-dir}") String uploadDir) {
        this.images = images;
        this.legacyDir = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    @GetMapping("/uploads/{name:.+}")
    public ResponseEntity<byte[]> get(@PathVariable String name) throws IOException {
        CacheControl cache = CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic().immutable();
        var stored = images.findById(name);
        if (stored.isPresent()) {
            return ResponseEntity.ok().cacheControl(cache)
                    .contentType(MediaType.parseMediaType(stored.get().getContentType()))
                    .body(stored.get().getData());
        }
        // Photos uploaded to the disk folder before images moved into the database
        Path file = legacyDir.resolve(name).normalize();
        if (file.startsWith(legacyDir) && Files.isRegularFile(file)) {
            String type = URLConnection.guessContentTypeFromName(name);
            return ResponseEntity.ok().cacheControl(cache)
                    .contentType(MediaType.parseMediaType(type != null ? type : "image/jpeg"))
                    .body(Files.readAllBytes(file));
        }
        return ResponseEntity.notFound().build();
    }
}