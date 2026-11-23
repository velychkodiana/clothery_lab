package lab.clothery.web;

import lab.clothery.repo.ClothingRepo;
import lab.clothery.repo.OutfitRepo;
import lab.clothery.repo.UserRepo;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

/** Server-rendered HTML page (Thymeleaf): static project text plus live numbers from the database. */
@Controller
public class PageController {
    private final UserRepo users;
    private final ClothingRepo clothes;
    private final OutfitRepo outfits;

    public PageController(UserRepo users, ClothingRepo clothes, OutfitRepo outfits) {
        this.users = users; this.clothes = clothes; this.outfits = outfits;
    }

    @GetMapping("/about")
    public String about(Model model) {
        model.addAttribute("users", users.count());
        model.addAttribute("items", clothes.count());
        model.addAttribute("outfits", outfits.count());
        return "about";
    }
}
