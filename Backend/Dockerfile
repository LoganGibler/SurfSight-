
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app

COPY . .

RUN sed -i 's/\r$//' gradlew && chmod +x gradlew

RUN ./gradlew --no-daemon clean build 


FROM eclipse-temurin:17-jre
WORKDIR /app


COPY --from=build /app/build/libs/*.jar app.jar

ENV PORT=8080
EXPOSE 8080



CMD ["sh","-c","java $JAVA_OPTS -Dserver.port=$PORT -jar app.jar"]