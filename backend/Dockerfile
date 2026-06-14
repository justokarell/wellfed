# Use the official OpenJDK 21 image for Java applications.
FROM eclipse-temurin:21-jdk

# Set the working directory.
WORKDIR /app

# Copy the Gradle wrapper and build files
COPY . .

# Clean and build the application
RUN ./gradlew clean build -x test --no-daemon

# Copy the Spring Boot JAR file into the Docker image.
COPY build/libs/*.jar app.jar

# Expose the port the app runs on.
EXPOSE 8080

# Start the Spring Boot application.
CMD ["java", "-jar", "app.jar"]
