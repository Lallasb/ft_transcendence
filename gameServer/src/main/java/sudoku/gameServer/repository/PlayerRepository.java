package sudoku.gameServer.repository;


import sudoku.gameServer.entity.Player;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerRepository extends JpaRepository<Player, String> {
}