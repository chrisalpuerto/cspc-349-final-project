// db functions

package helpers

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func verifyDatabaseStructure(
	ctx context.Context,
	db *pgxpool.Pool,
) error {
	var schemaExists bool
	var usersTableExists bool

	err := db.QueryRow(
		ctx,
		`
		SELECT
			EXISTS (
				SELECT 1
				FROM information_schema.schemata
				WHERE schema_name = $1
			),
			EXISTS (
				SELECT 1
				FROM information_schema.tables
				WHERE table_schema = $1
				  AND table_name = $2
			)`,
		"app",
		"users",
	).Scan(&schemaExists, &usersTableExists)

	if err != nil {
		return fmt.Errorf("checking database structure: %w", err)
	}
	if !schemaExists {
		return errors.New("required schema app does not exist")
	}
	if !usersTableExists {
		return errors.New("required table app.users does not exist")
	}

	return nil
}

func ConnectPostgresDB() *pgxpool.Pool {
	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		log.Fatal("DATABASE_URL environment variable is required")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	db, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		log.Fatalf("Unable to create db pool: %v", err)
	}

	if err := db.Ping(ctx); err != nil {
		db.Close()
		log.Fatalf("Unable to ping db: %v", err)
	}

	if err := verifyDatabaseStructure(ctx, db); err != nil {
		db.Close()
		log.Fatalf("Database is not initialized: %v", err)
	}

	log.Println("Connected to postgres db successfully.")
	return db
}
