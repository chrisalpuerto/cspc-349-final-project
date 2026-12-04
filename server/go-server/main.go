// Go API server initialized with Gin
// written by Chris Alpuerto

package main

import (
	"context"
	"log"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

func health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "healthy",
	})
}
func connectPostgresDB() *pgxpool.Pool {
	databaseURL := os.Getenv("DATABASE_URL")
	if databaseURL == "" {
		log.Fatal("DATABASE_URL did not import from .env")
	}
	db, err := pgxpool.New(context.Background(), databaseURL)
	if err != nil {
		log.Fatalf("Unable to create db pool: %v", err)
	}

	if err := db.Ping(context.Background()); err != nil {
		db.Close()
		log.Fatalf("Unable to ping db: %v", err)
	}
	log.Println("Connected to postgres db successfully.")
	return db
}

func main() {
	db := connectPostgresDB()
	defer db.Close()

	router := gin.Default()
	router.GET("/health", health)

	router.GET("/check-db", func(c *gin.Context) {
		if err := db.Ping(context.Background()); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Unable to ping db",
			})
			return
		}
		c.JSON(http.StatusOK, gin.H{
			"status": "db is connected",
		})
	})

	run_router := router.Run(":8080")
	if run_router != nil {
		panic(run_router)
	}
}
