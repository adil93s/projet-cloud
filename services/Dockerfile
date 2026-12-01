# syntax=docker/dockerfile:1.7
# Dockerfile commun aux microservices Spring Boot.
# Contexte : racine du dépôt (le contrat gRPC partagé se trouve dans proto/).
#   docker buildx build -f services/Dockerfile --build-arg SERVICE=catalog-service .
ARG SERVICE

# --- Étape 1 : compilation sur l'architecture native de la machine de build (pas d'émulation) ---
FROM --platform=$BUILDPLATFORM eclipse-temurin:17-jdk AS build
ARG SERVICE
WORKDIR /workspace/services/${SERVICE}
COPY services/${SERVICE}/mvnw services/${SERVICE}/pom.xml ./
COPY services/${SERVICE}/.mvn .mvn
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -q dependency:go-offline
COPY proto /workspace/proto
COPY services/${SERVICE}/src src
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -q package -DskipTests \
 && java -Djarmode=tools -jar target/${SERVICE}.jar extract --layers --destination /extracted \
 && mv /extracted/application/${SERVICE}.jar /extracted/application/app.jar

# --- Étape 2 : image d'exécution (JRE 17), utilisateur non root ---
FROM eclipse-temurin:17-jre
RUN groupadd --system --gid 10001 app \
 && useradd --system --uid 10001 --gid app --no-create-home --shell /usr/sbin/nologin app
WORKDIR /app
# Couches de la moins à la plus changeante : les dépendances restent en cache entre deux builds
COPY --from=build /extracted/dependencies/ ./
COPY --from=build /extracted/spring-boot-loader/ ./
COPY --from=build /extracted/snapshot-dependencies/ ./
COPY --from=build /extracted/application/ ./
USER 10001:10001
# 8080 : API REST + Actuator ; 9090 : gRPC (catalog-service uniquement)
EXPOSE 8080 9090
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
