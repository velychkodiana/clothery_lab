package lab.clothery.web;

import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;
import lab.clothery.model.Outfit;
import lab.clothery.model.Report;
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

/** Outfits that users chose to share with everybody. */
@RestController
@Tag(name = "Community")
@RequestMapping("/api/community")
public class CommunityController {
    private final OutfitRepo outfits;
    private final ReportRepo reports;
    private final UserRepo users;

    public CommunityController(OutfitRepo outfits, ReportRepo reports, UserRepo users) {
        this.outfits = outfits; this.reports = reports; this.users = users;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<CommunityOutfitDto> feed(Authentication auth) {
        return outfits.findCommunity().stream().map(o -> new CommunityOutfitDto(
                o.getId(), o.getName(), o.getItems().stream().map(Dtos.ClothingDto::of).toList(), o.getSeason(),
                author(o.getOwner().getEmail()), o.getOwner().getEmail().equals(auth.getName()))).toList();
    }

    /** Report a shared outfit to the moderators. */
    @PostMapping("/{id}/report")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public void report(Authentication auth, @PathVariable Long id, @Valid @RequestBody(required = false) ReportRequest req) {
        Outfit o = outfits.findById(id).filter(x -> x.isShared() && !x.isHidden())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var me = users.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if (o.getOwner().getId().equals(me.getId()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot report your own outfit");
        if (reports.existsByOutfitIdAndReporterId(id, me.getId())) return; // already reported
        String reason = req == null || req.reason() == null ? "" : req.reason().trim();
        reports.save(new Report(o, me, reason));
    }

    /** Show only the part before @ so e-mail addresses stay private. */
    private static String author(String email) {
        int at = email.indexOf('@');
        return at > 0 ? email.substring(0, at) : email;
    }
}
