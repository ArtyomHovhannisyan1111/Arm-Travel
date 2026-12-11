# Armenia Travel

The application requires MySQL. Configure `MYSQL_HOST`, `MYSQL_PORT`,
`MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD` before starting it.
Liquibase creates and seeds the database schema on startup.

The React frontend is in `website`. Start this backend with `.\mvnw.cmd
spring-boot:run`, then run `npm install` and `npm run dev` from `website`.
Vite proxies frontend API requests to this Spring Boot service on port 8080.
