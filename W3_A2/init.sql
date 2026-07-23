CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    done BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_tasks_done ON tasks(done);

-- Seed data for testing persistence
INSERT INTO tasks (title, done) VALUES ('Complete A2 assignment', true), ('Test Postgres DB', false);
