package lab.clothery.config;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.net.URI;

/**
 * Hosting platforms such as Render hand out a single URL like postgres://user:pass@host:5432/db.
 * JDBC wants jdbc:postgresql://host:5432/db plus separate credentials, so convert it when DATABASE_URL is set.
 * Locally (no DATABASE_URL) Spring Boot uses DB_URL from application.properties instead.
 */
@Configuration
@ConditionalOnProperty(name = "DATABASE_URL")
public class DatabaseConfig {

    @Bean
    DataSource dataSource(@Value("${DATABASE_URL}") String url) {
        URI uri = URI.create(url.replaceFirst("^postgres(ql)?://", "http://"));
        String[] auth = uri.getUserInfo().split(":", 2);
        int port = uri.getPort() == -1 ? 5432 : uri.getPort();
        boolean internal = !uri.getHost().contains(".");           // Render internal hostnames have no dots
        String jdbc = "jdbc:postgresql://" + uri.getHost() + ":" + port + uri.getPath()
                + (internal ? "" : "?sslmode=require");
        HikariDataSource ds = new HikariDataSource();
        ds.setJdbcUrl(jdbc);
        ds.setUsername(auth[0]);
        ds.setPassword(auth.length > 1 ? auth[1] : "");
        ds.setMaximumPoolSize(5);
        return ds;
    }
}
