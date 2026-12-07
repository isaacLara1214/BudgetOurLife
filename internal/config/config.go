// Package config loads runtime settings from environment variables.
//
// Every setting comes from the environment (12-factor style) so the same
// binary runs in dev (compose.dev.yaml / .env) and on the home server.
package config

import (
	"errors"
	"os"
)

// Config holds everything the API needs to start.
type Config struct {
	// Addr is the listen address, e.g. ":8080".
	Addr string
	// DatabaseURL is a Postgres connection string,
	// e.g. "postgres://budget:budget@localhost:5432/budget?sslmode=disable".
	DatabaseURL string
	// Env is "dev" or "prod". It switches logging format and similar defaults.
	Env string
}

// Load reads the config from the environment and validates required values.
func Load() (Config, error) {
	cfg := Config{
		Addr:        getenv("API_ADDR", ":8080"),
		DatabaseURL: os.Getenv("DATABASE_URL"),
		Env:         getenv("APP_ENV", "dev"),
	}
	if cfg.DatabaseURL == "" {
		return Config{}, errors.New("DATABASE_URL is required")
	}
	return cfg, nil
}

// IsDev reports whether the app runs in development mode.
func (c Config) IsDev() bool { return c.Env == "dev" }

func getenv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}
