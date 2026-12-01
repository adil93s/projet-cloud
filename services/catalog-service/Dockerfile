# syntax=docker/dockerfile:1.7
# Contexte de build = racine du dépôt (le contrat gRPC est dans proto/) :
#   docker build -f services/catalog-service/Dockerfile -t adil93r/billetterie-catalog .

# Le jar est le même sur toutes les architectures : on compile en natif
FROM --platform=$BUILDPLATFORM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY proto ./proto
COPY services/catalog-service/pom.xml services/catalog-service/
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -f services/catalog-service/pom.xml dependency:go-offline
COPY services/catalog-service/src services/catalog-service/src
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q -f services/catalog-service/pom.xml package -DskipTests \
 && java -Djarmode=tools -jar services/catalog-service/target/catalog-service-*.jar \
         extract --layers --launcher --destination /extracted

FROM eclipse-temurin:21-jre-alpine
# Utilisateur non root (UID fixe, exigé par le securityContext Kubernetes)
RUN addgroup -S app && adduser -S -G app -u 10001 app
WORKDIR /app
# Une couche par type de contenu : les dépendances changent rarement, le code souvent
COPY --from=build /extracted/dependencies/ ./
COPY --from=build /extracted/spring-boot-loader/ ./
COPY --from=build /extracted/snapshot-dependencies/ ./
COPY --from=build /extracted/application/ ./
USER 10001
EXPOSE 8081 9090
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
