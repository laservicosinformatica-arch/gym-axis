CREATE TABLE IF NOT EXISTS gym_record (
    id UUID PRIMARY KEY,
    area VARCHAR(32) NOT NULL,
    payload CLOB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
CREATE INDEX IF NOT EXISTS gym_record_area ON gym_record(area, created_at);