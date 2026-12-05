package sudoku.gameServer.repository;


import sudoku.gameServer.entity.Player;
// import java.util.Optional;
// import java.util.List;
// import org.springframework.data.jpa.repository.Query;
// import org.hibernate.query.Page;
// import org.springframework.data.domain.Pageable;
// import org.hibernate.query.Page;

import org.springframework.data.jpa.repository.JpaRepository;

/*
find a player by id (provided), +
save (provided),
a leaderboard query with a page size,
a rank query,
an atomic update for a finished game, if you take the race-condition protection seriously.
*/

public interface PlayerRepository extends JpaRepository<Player, String> {
}