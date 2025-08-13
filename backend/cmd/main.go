package main

import (
	"database/sql"
	"log"
	"os"

	routes "backend/internal/handlers"

	"github.com/gin-contrib/cors"
	"github.com/gin-contrib/sessions"
	"github.com/gin-contrib/sessions/postgres"
	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
)

func setupRoutes(r *gin.Engine, db *sql.DB) {
	routes.SetupAdminRoutes(r, db)
	routes.SetupUserRoutes(r, db)
	routes.SetupProblemRoutes(r, db)
	routes.SetupContestRoutes(r, db)
}

func main() {
	/* PostgreSQL Database */
	user := os.Getenv("DB_USER")
	password := os.Getenv("DB_PASSWORD")
	dbname := os.Getenv("DB_NAME")
	host := os.Getenv("DB_HOST")
	port := os.Getenv("DB_PORT")
	connStr := "host=" + host + " user=" + user + " password=" + password + " dbname=" + dbname + " port=" + port + " sslmode=disable"
	db, err := sql.Open("postgres", connStr)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	r := gin.Default()

	/* CORS */
	ip := os.Getenv("IP_ADDRESS")
	config := cors.Config{
		AllowOrigins:     []string{"http://" + ip},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}
	r.Use(cors.New(config))

	/* Sessions */
	store, err := postgres.NewStore(db, []byte("secret"))
	if err != nil {
		log.Fatal(err)
	}
	r.Use(sessions.Sessions("mysession", store))

	/* Handlers */
	setupRoutes(r, db)

	r.Run(":3000")
}
