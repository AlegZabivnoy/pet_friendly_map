CREATE TABLE places (
    id              SERIAL PRIMARY KEY,
    name            TEXT             NOT NULL,
    description     TEXT,
    category        TEXT             NOT NULL
        CHECK (category IN ('cafe', 'restaurant', 'park', 'playground')),
    latitude        DOUBLE PRECISION NOT NULL,
    longitude       DOUBLE PRECISION NOT NULL,
    address         TEXT,
    image_url       TEXT,
    rating          NUMERIC(2, 1),

    -- условия для собак; NULL = пока неизвестно
    max_dog_size    TEXT CHECK (max_dog_size IN ('small', 'medium', 'large')),
    indoor_allowed  BOOLEAN,
    terrace_allowed BOOLEAN,
    water_bowl      BOOLEAN,

    -- откуда пришло место: google_sheet, kmda, osm, google_places, user
    source          TEXT             NOT NULL DEFAULT 'manual',
    source_id       TEXT,
    verified_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ      NOT NULL DEFAULT now(),

    UNIQUE (source, source_id)
);

CREATE INDEX places_category_idx ON places (category);