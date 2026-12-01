# syntax=docker/dockerfile:1.7
# Contexte de build : racine du dépôt (docker build -f services/catalog-service/Dockerfile .)

# --- Étape 1 : compilation, exécutée sur l'architecture de la machine de build (pas d'émulation) ---
FROM --platform=$BUILDPLATFORM eclipse-temurin:17-jdk AS build
WORKDIR /workspace/services/catalog-service
COPY services/catalog-service/mvnw services/catalog-service/pom.xml ./
COPY services/catalog-service/.mvn .mvn
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -q dependency:go-offline
COPY services/catalog-service/src src
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -q package -DskipTests \
 && java -Djarmode=tools -jar target/catalog-service.jar extract --layers --destination /extracted

# --- Étape 2 : image d'exécution minimale (JRE), utilisateur non root ---
FROM eclipse-temurin:17-jre
RUN groupadd --system --gid 10001 app \
 && useradd --system --uid 10001 --gid app --no-create-home --shell /usr/sbin/nologin app
WORKDIR /app
# Couches ordonnées de la moins à la plus changeante pour profiter du cache
COPY --from=build /extracted/dependencies/ ./
COPY --from=build /extracted/spring-boot-loader/ ./
COPY --from=build /extracted/snapshot-dependencies/ ./
COPY --from=build /extracted/application/ ./
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-Djava.security.egd=file:/dev/./urandom", "-jar", "catalog-service.jar"]
