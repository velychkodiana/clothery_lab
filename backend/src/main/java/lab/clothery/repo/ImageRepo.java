package lab.clothery.repo;

import lab.clothery.model.StoredImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImageRepo extends JpaRepository<StoredImage, String> {}