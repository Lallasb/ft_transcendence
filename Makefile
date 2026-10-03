all: up

up:
	docker-compose up --build

down:
	docker-compose down

clean:
	docker-compose down --rmi all -v

re: clean all
.PHONY: all up down clean re