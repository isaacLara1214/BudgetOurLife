// Command migrate runs goose database migrations.
//
//	go run ./cmd/migrate up              apply all pending migrations
//	go run ./cmd/migrate down            roll back the latest migration
//	go run ./cmd/migrate status          list applied / pending migrations
//	go run ./cmd/migrate redo            down + up the latest migration
//	go run ./cmd/migrate reset           roll back everything
//	go run ./cmd/migrate create <name>   new empty SQL migration in ./migrations
//
// It reads DATABASE_URL from the environment (the Makefile loads .env).
package main

import (
	"context"
	"database/sql"
	"fmt"
	"os"

	_ "github.com/jackc/pgx/v5/stdlib" // registers the "pgx" database/sql driver
	"github.com/pressly/goose/v3"

	"github.com/isaacLara1214/BudgetOurLife/migrations"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "migrate:", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	if len(args) == 0 {
		return fmt.Errorf("usage: migrate <up|down|status|redo|reset|create NAME>")
	}
	command, rest := args[0], args[1:]

	goose.SetSequential(true) // 00002_name.sql instead of timestamps
	if err := goose.SetDialect("postgres"); err != nil {
		return err
	}

	// "create" writes a new file on disk, so it uses the real directory
	// and doesn't need a database connection.
	if command == "create" {
		if len(rest) != 1 {
			return fmt.Errorf("usage: migrate create <name>")
		}
		return goose.Create(nil, "migrations", rest[0], "sql")
	}

	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		return fmt.Errorf("DATABASE_URL is required")
	}
	db, err := sql.Open("pgx", dbURL)
	if err != nil {
		return err
	}
	defer db.Close()

	// Every other command reads the migrations embedded in the binary.
	goose.SetBaseFS(migrations.FS)
	return goose.RunContext(context.Background(), command, db, ".", rest...)
}
