CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    avatar_url    VARCHAR(255) ,
    password_hash VARCHAR(255) NOT NULL,
    secret_answer    VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- in case of user delet his account  => must add //TODO