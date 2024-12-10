# Use the official OpenJDK 17 image for Java applications.
FROM openjdk:17-jdk-slim

# Set the working directory.
WORKDIR /app

# Copy the Spring Boot JAR file into the Docker image.
COPY target/*.jar app.jar

# Expose the port the app runs on.
EXPOSE 8080

# Start the Spring Boot application.
CMD ["java", "-jar", "app.jar"]
