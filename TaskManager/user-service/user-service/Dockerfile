# Stage 1: Build the JAR using Maven
FROM maven:3.8.4-openjdk-17 AS build

# Set the working directory
WORKDIR /app

# Copy the pom.xml and download dependencies (to cache them)
COPY pom.xml .
RUN mvn dependency:go-offline

# Copy the source code and build the application
COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Run the application using a slim JDK image
FROM openjdk:17-jdk-slim

# Set the working directory
WORKDIR /app

# Copy the built JAR from the build stage
COPY --from=build /app/target/user-service-0.0.1-SNAPSHOT.jar .

# Expose the port (assuming 8081 for user-service)
EXPOSE 8081

# Run the JAR
ENTRYPOINT ["java", "-jar", "user-service-0.0.1-SNAPSHOT.jar"]