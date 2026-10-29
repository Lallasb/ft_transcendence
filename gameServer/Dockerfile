FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY src/*.java .
RUN javac *.java

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/*.class .
EXPOSE 8084
CMD ["java", "SudokuGridMaker"]