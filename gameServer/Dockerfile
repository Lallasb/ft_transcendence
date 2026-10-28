FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY *.java .
RUN javac *.java

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/*.class .
EXPOSE 8080
CMD ["java", "SudokuGridMaker"]