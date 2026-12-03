FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY api/clinic-api/pom.xml api/clinic-api/
RUN --mount=type=cache,target=/root/.m2 mvn -B -f api/clinic-api/pom.xml dependency:go-offline
COPY api/clinic-api/src api/clinic-api/src
COPY infra/database/migrations infra/database/migrations
RUN --mount=type=cache,target=/root/.m2 mvn -B -f api/clinic-api/pom.xml package
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /workspace/api/clinic-api/target/clinic-api-1.0.0.jar app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
