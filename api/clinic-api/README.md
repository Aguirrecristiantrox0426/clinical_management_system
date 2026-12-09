# API de Clínica Vida

API REST de Java 21 con Spring Boot, Spring Security, Spring Data JPA, Hibernate y Flyway. Los controladores y servicios están agrupados por autenticación, catálogos, agenda, facturación y operación. `Domain`, `Inputs` y `Views` definen la persistencia y la frontera HTTP.

Para ejecutar la API con MySQL y la web, usa la [guía de instalación](../../docs/fase-6/ejecucion.md). El [catálogo de API](../../docs/fase-6/api.md) contiene rutas, roles y ejemplos. Desde esta carpeta, con Java 21 y Maven instalado, `mvn test` ejecuta JUnit y Mockito.
