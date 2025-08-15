CREATE TABLE "users" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "session_id" TEXT UNIQUE NOT NULL,
    "location" TEXT,
    "weather_time" TEXT,
    "max_wind_speed" REAL,
    "max_rain_chance" REAL,
    "min_temperature" REAL,
    "max_temperature" REAL,
    "max_snow_chance" REAL,
    "created_at" TEXT,
    "updated_at" TEXT
); 