FROM openjdk:17-jdk-slim

WORKDIR /app

COPY pom.xml .
RUN apt-get update && apt-get install -y maven && rm -rf /var/lib/apt/lists/*
RUN mvn dependency:download-dependencies

COPY src ./src
RUN mvn clean package -DskipTests

FROM openjdk:17-jdk-slim
WORKDIR /app
COPY --from=0 /app/target/upi-analyzer-1.0.0.jar .

EXPOSE 8080

CMD ["java", "-jar", "upi-analyzer-1.0.0.jar"]
