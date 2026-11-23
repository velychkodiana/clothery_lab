package lab.clothery.web;

import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;
import lab.clothery.model.Clothing;
import lab.clothery.model.Outfit;
import lab.clothery.model.Season;
import lab.clothery.repo.ClothingRepo;
import lab.clothery.repo.OutfitRepo;
import lab.clothery.repo.ReportRepo;
import lab.clothery.repo.UserRepo;
import lab.clothery.web.Dtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@Tag(name = "Outfits")
@RequestMapping("/api/outfits")
public class OutfitsController {
    private final OutfitRepo outfits;
    private final ClothingRepo clothes;
    private final UserRepo users;
    private final ReportRepo reports;

    public OutfitsController(OutfitRepo outfits, ClothingRepo clothes, UserRepo users, ReportRepo reports) {
        this.outfits = outfits; this.clothes = clothes; this.users = users; this.reports = reports;
    }

    @GetMapping
    public List<OutfitDto> list(Authentication auth) {
        return outfits.findByOwnerEmail(auth.getName()).stream().map(OutfitDto::of).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OutfitDto create(Authentication auth, @Valid @RequestBody OutfitRequest req) {
        var owner = users.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        // every item must belong to the current user
        List<Clothing> items = (req.itemIds() == null ? List.<Long>of() : req.itemIds()).stream()
                .map(id -> clothes.findByIdAndOwnerEmail(id, auth.getName())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown item " + id)))
                .toList();
        if (items.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Pick at least one item");
        return OutfitDto.of(outfits.save(new Outfit(owner, req.name().trim(), new java.util.ArrayList<>(items),
                req.season() == null ? Season.ANY : req.season())));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(Authentication auth, @PathVariable Long id) {
        Outfit o = outfits.findByIdAndOwnerEmail(id, auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        reports.deleteByOutfitId(id);
        outfits.delete(o);
    }

    /** Publish the outfit to the community feed. */
    @PostMapping("/{id}/share")
    @Transactional
    public OutfitDto share(Authentication auth, @PathVariable Long id) {
        Outfit o = outfits.findByIdAndOwnerEmail(id, auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (o.isHidden()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This outfit was removed by a moderator");
        o.setShared(true);
        return OutfitDto.of(o);
    }

    @DeleteMapping("/{id}/share")
    @Transactional
    public OutfitDto unshare(Authentication auth, @PathVariable Long id) {
        Outfit o = outfits.findByIdAndOwnerEmail(id, auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        o.setShared(false);
        return OutfitDto.of(o);
    }
}
