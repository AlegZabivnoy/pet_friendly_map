-- пустой ник хранится как NULL, а не '@user'
ALTER TABLE users ALTER COLUMN nickname DROP NOT NULL;
UPDATE users SET nickname = NULL WHERE nickname = '@user';

-- уникальность email и заполненного ника на уровне базы
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email);
CREATE UNIQUE INDEX IF NOT EXISTS users_nickname_unique
    ON users (nickname)
    WHERE nickname IS NOT NULL;

-- размер питомца
ALTER TABLE pets
    ADD COLUMN IF NOT EXISTS size TEXT NOT NULL DEFAULT 'medium'
    CHECK (size IN ('small', 'medium', 'large'));