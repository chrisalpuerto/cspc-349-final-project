// Go API server initialized with Gin
// written by Chris Alpuerto

package main

import (
	"context"
	"net/http"

	"github.com/gin-gonic/gin"

	"go-server/helpers"
)

func health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "healthy",
	})
}

func main() {
	db := helpers.ConnectPostgresDB()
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
