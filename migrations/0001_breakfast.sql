CREATE TABLE bookings (
 id TEXT PRIMARY KEY NOT NULL,
 included INTEGER NOT NULL CHECK(included IN (0,1)),
 deadline INTEGER NOT NULL,
 approved INTEGER NOT NULL DEFAULT 0,
 receipt TEXT UNIQUE,
 link TEXT UNIQUE,
 expires INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX cleanup ON bookings(deadline);
