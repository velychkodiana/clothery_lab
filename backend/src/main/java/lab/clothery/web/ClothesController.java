package lab.clothery.web;

import io.swagger.v3.oas.annotations.tags.Tag;

import lab.clothery.model.Category;
import lab.clothery.model.Clothing;
import lab.clothery.repo.ClothingRepo;
import lab.clothery.repo.OutfitRepo;
import lab.clothery.repo.UserRepo;
import lab.clothery.web.Dtos.ClothingDto;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;

@RestController
@Tag(name = "Wardrobe")
@RequestMapping("/api/clothes")
public class ClothesController {
    private final ClothingRepo clothes;
    private final OutfitRepo outfits;
    private final UserRepo users;
    private final FileStorage files;

    public ClothesController(ClothingRepo clothes, OutfitRepo outfits, UserRepo users, FileStorage files) {
        this.clothes = clothes; this.outfits = outfits; this.users = users; this.files = files;
    }

    @GetMapping
    public List<ClothingDto> list(Authentication auth) {
        return clothes.findByOwnerEmail(auth.getName()).stream().map(ClothingDto::of).toList();
    }

    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    public ClothingDto create(Authentication auth,
                              @RequestParam String name,
                              @RequestParam Category category,
                              @RequestParam(defaultValue = "") String color,
                              @RequestParam(required = false) MultipartFile photo) throws IOException {
        validate(name, color);
        // a valid token for a user that no longer exists -> 401, the client then asks to log in again
        var owner = users.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        String file = files.save(photo);
        return ClothingDto.of(clothes.save(new Clothing(owner, name.trim(), category, color.trim(), file)));
    }

    /** Edit name, category, color and optionally replace the photo. */
    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    @Transactional
    public ClothingDto update(Authentication auth, @PathVariable Long id,
                              @RequestParam String name,
                              @RequestParam Category category,
                              @RequestParam(defaultValue = "") String color,
                              @RequestParam(required = false) MultipartFile photo) throws IOException {
        validate(name, color);
        Clothing c = clothes.findByIdAndOwnerEmail(id, auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String newFile = files.save(photo);
        c.update(name.trim(), category, color.trim());
        if (newFile != null) {
            files.delete(c.getImageFile());
            c.setImageFile(newFile);
        }
        return ClothingDto.of(c);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(Authentication auth, @PathVariable Long id) {
        Clothing c = clothes.findByIdAndOwnerEmail(id, auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        outfits.findByItemsId(id).forEach(o -> o.getItems().remove(c)); // detach from outfits first
        clothes.delete(c);
        files.delete(c.getImageFile());
    }

    private void validate(String name, String color) {
        if (name.isBlank() || name.length() > 80 || color.length() > 30)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid name or color");
    }
}
