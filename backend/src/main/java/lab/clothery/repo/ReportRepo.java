package lab.clothery.repo;

import lab.clothery.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportRepo extends JpaRepository<Report, Long> {
    boolean existsByOutfitIdAndReporterId(Long outfitId, Long reporterId);
    List<Report> findAllByOrderByCreatedAtAsc();
    void deleteByOutfitId(Long outfitId);
}
