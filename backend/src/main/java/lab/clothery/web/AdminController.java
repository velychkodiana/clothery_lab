package lab.clothery.web;

import io.swagger.v3.oas.annotations.tags.Tag;

import lab.clothery.model.Outfit;
import lab.clothery.model.User;
import lab.clothery.repo.ClothingRepo;
import lab.clothery.repo.OutfitRepo;
import lab.clothery.repo.ReportRepo;
import lab.clothery.repo.UserRepo;
import lab.clothery.web.Dtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/** Moderation tools. Only users with the ADMIN role can call /api/admin/** (see SecurityConfig). */
@RestController
@Tag(name = "Moderation")
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepo users;
    private final ClothingRepo clothes;
    private final OutfitRepo outfits;
    private final ReportRepo reports;

    public AdminController(UserRepo users, ClothingRepo clothes, OutfitRepo outfits, ReportRepo reports) {
        this.users = users; this.clothes = clothes; this.outfits = outfits; this.reports = reports;
    }

    @GetMapping("/reports")
    @Transactional(readOnly = true)
    public List<AdminReportDto> reports() {
        return reports.findAllByOrderByCreatedAtAsc().stream().map(r -> new AdminReportDto(
                r.getId(), r.getOutfit().getId(), r.getOutfit().getName(),
                r.getOutfit().getOwner().getEmail(), r.getReporter().getEmail(), r.getReason(),
                r.getOutfit().getItems().stream().map(Dtos.ClothingDto::of).toList())).toList();
    }

    @PostMapping("/reports/{id}/dismiss")
    public void dismiss(@PathVariable Long id) {
        if (reports.existsById(id)) reports.deleteById(id);
    }

    /** Remove an outfit from the community feed (its reports are closed). The owner keeps it privately. */
    @PostMapping("/outfits/{id}/hide")
    @Transactional
    public void hide(@PathVariable Long id) {
        Outfit o = outfits.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        o.setHidden(true);
        reports.deleteByOutfitId(id);
    }

    @GetMapping("/users")
    public List<AdminUserDto> users() {
        return users.findAll().stream().map(u -> new AdminUserDto(u.getId(), u.getEmail(), u.getRole(),
                u.isBlocked(), clothes.countByOwnerId(u.getId()), outfits.countByOwnerId(u.getId()))).toList();
    }

    @PostMapping("/users/{id}/block")
    @Transactional
    public void block(@PathVariable Long id) { setBlocked(id, true); }

    @PostMapping("/users/{id}/unblock")
    @Transactional
    public void unblock(@PathVariable Long id) { setBlocked(id, false); }

    private void setBlocked(Long id, boolean value) {
        User u = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if ("ADMIN".equals(u.getRole()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Administrators cannot be blocked");
        u.setBlocked(value);
    }
}
