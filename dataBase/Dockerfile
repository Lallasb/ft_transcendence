FROM postgres:16-alpine

# ENV POSTGRES_USER=postgres_admin
# ENV POSTGRES_DB=postgres


COPY ./init.sh /docker-entrypoint-initdb.d/init.sh


RUN chmod +x /docker-entrypoint-initdb.d/init.sh

EXPOSE 5432
