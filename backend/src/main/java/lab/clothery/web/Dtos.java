package lab.clothery.web;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lab.clothery.model.Category;
import lab.clothery.model.Clothing;
import lab.clothery.model.Outfit;
import lab.clothery.model.Season;

import java.util.List;

public class Dtos {
    public record Credentials(@Email @NotBlank String email, @NotBlank @Size(min = 8, max = 100) String password) {}
    public record AuthResponse(String token, String email, String role) {}

    public record ClothingDto(Long id, String name, Category category, String color, String imageUrl) {
        public static ClothingDto of(Clothing c) {
            return new ClothingDto(c.getId(), c.getName(), c.getCategory(), c.getColor(),
                    c.getImageFile() == null ? null : "/uploads/" + c.getImageFile());
        }
    }

    public record OutfitRequest(@NotBlank @Size(max = 80) String name, List<Long> itemIds, Season season) {}
    public record OutfitDto(Long id, String name, List<ClothingDto> items, Season season, boolean shared, boolean hidden) {
        public static OutfitDto of(Outfit o) {
            return new OutfitDto(o.getId(), o.getName(), o.getItems().stream().map(ClothingDto::of).toList(),
                    o.getSeason(), o.isShared(), o.isHidden());
        }
    }

    // community
    public record CommunityOutfitDto(Long id, String name, List<ClothingDto> items, Season season, String author, boolean mine) {}
    public record ReportRequest(@Size(max = 200) String reason) {}

    // admin
    public record AdminUserDto(Long id, String email, String role, boolean blocked, long items, long outfits) {}
    public record AdminReportDto(Long id, Long outfitId, String outfitName, String author, String reporter,
                                 String reason, List<ClothingDto> items) {}
}
