// Go API server initialized with Gin
// written by Chris Alpuerto

package main

import (
	"net/http"
	"github.com/gin-gonic/gin"
)


func health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "healthy",
	})
}

func main() {
	router := gin.Default()

	router.GET("/health", health)
	

	run_router := router.Run(":8080")
	if run_router != nil {
		panic(run_router)
	}
}