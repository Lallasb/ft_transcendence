all: up

up:
	docker compose up  -d --build

down:
	docker compose down

clean:
	docker compose down --remove-orphans

fclean:
	docker compose down --rmi local -v --remove-orphans

re: clean all

.PHONY: all up down clean fclean re