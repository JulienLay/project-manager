# Étape 1 : construction du backend avec Maven
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
# Copier le fichier de dépendances Maven
COPY pom.xml .
# Télécharger les dépendances
RUN mvn dependency:go-offline
# Copier le code source
COPY src ./src
# Compiler et empaqueter l'application Spring Boot
RUN mvn clean package -DskipTests

# Étape 2 : exécution du backend avec Java Runtime
FROM eclipse-temurin:21-jre AS runtime
WORKDIR /app
# Créer un groupe système spring et un utilisateur système spring appartenant à ce groupe
RUN groupadd --system spring && useradd --system --gid spring spring
# Copier le JAR généré lors de la première étape
COPY --from=build /app/target/*.jar app.jar
# Exécuter avec l'utilisateur non-root
USER spring
EXPOSE 8080
# Démarrer l'application Spring Boot
ENTRYPOINT ["java", "-jar", "app.jar"]