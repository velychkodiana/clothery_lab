package lab.clothery.repo;

import lab.clothery.model.Clothing;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClothingRepo extends JpaRepository<Clothing, Long> {
    List<Clothing> findByOwnerEmail(String email);
    Optional<Clothing> findByIdAndOwnerEmail(Long id, String email);
    long countByOwnerId(Long ownerId);
}
