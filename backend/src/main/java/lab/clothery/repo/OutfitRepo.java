package lab.clothery.repo;

import lab.clothery.model.Outfit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface OutfitRepo extends JpaRepository<Outfit, Long> {
    List<Outfit> findByOwnerEmail(String email);
    Optional<Outfit> findByIdAndOwnerEmail(Long id, String email);
    List<Outfit> findByItemsId(Long clothingId);
    long countByOwnerId(Long ownerId);

    /** Outfits visible in the community feed: shared, not removed, author not blocked. */
    @Query("select o from Outfit o where o.shared = true and (o.hidden is null or o.hidden = false) "
         + "and (o.owner.blocked is null or o.owner.blocked = false) order by o.id desc")
    List<Outfit> findCommunity();
}
