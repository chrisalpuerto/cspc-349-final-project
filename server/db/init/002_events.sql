CREATE TABLE IF NOT EXISTS app.events (
    id BIGINT GENERATED ALWAYS AS IDENTITY
    PRIMARY KEY,

    user_id BIGINT NOT NULL
        REFERENCES app.users(id)
        ON DELETE CASCADE,

    title VARCHAR(128) NOT NULL,
    course VARCHAR(64),
    event_type VARCHAR(32) NOT NULL DEFAULT
    'assignment',
    event_date DATE NOT NULL,
    event_time TIME,
    description TEXT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT
    NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT
    NOW(),

    CHECK (
        event_type IN (
            'assignment',
            'exam',
            'study',
            'personal',
            'holiday'
        )
    )
);

CREATE INDEX IF NOT EXISTS events_user_date_idx
    ON app.events (user_id, event_date,
    event_time);