package handlers

import (
	"database/sql"
	"net/http"
	"strconv"

	"github.com/gin-contrib/sessions"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

const RATING_DEFAULT = 500

func checkAuthentication(c *gin.Context) string {
	session := sessions.Default(c)
	userID := session.Get("user_id")
	if userID == nil {
		return ""
	}
	return userID.(string)
}

func SetupUserRoutes(r *gin.Engine, db *sql.DB) {
	r.GET("/api/user/:id", func(c *gin.Context) {
		id := c.Param("id")

		var user User
		err := db.QueryRow("SELECT id, username, rating FROM users WHERE id = $1", id).Scan(&user.ID, &user.Username, &user.Rating)
		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			}
			return
		}
		c.JSON(http.StatusOK, user)
	})

	r.POST("/api/user/signup", func(c *gin.Context) {
		var user UserCredentials
		if err := c.BindJSON(&user); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		tx, err := db.Begin()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer tx.Rollback()

		_, err = tx.Exec("SET TRANSACTION ISOLATION LEVEL SERIALIZABLE")
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		var exists bool
		err = tx.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE username = $1)", user.Username).Scan(&exists)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if exists {
			c.JSON(http.StatusForbidden, gin.H{"error": "Username already exists"})
			return
		}

		encryptedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		var userID string
		err = tx.QueryRow("INSERT INTO users (username, encrypted_password, rating) VALUES ($1, $2, $3) RETURNING id",
			user.Username, encryptedPassword, RATING_DEFAULT).Scan(&userID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		err = tx.Commit()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		session := sessions.Default(c)
		session.Set("user_id", userID)
		session.Save()

		c.JSON(http.StatusOK, gin.H{"status": "user created"})
	})

	r.POST("/api/user/logout", func(c *gin.Context) {
		session := sessions.Default(c)
		session.Clear()
		session.Save()
		c.JSON(http.StatusOK, gin.H{"status": "logged out"})
	})

	r.POST("/api/user/login", func(c *gin.Context) {
		var login UserCredentials
		if err := c.BindJSON(&login); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		var encryptedPassword []byte
		var user User
		err := db.QueryRow("SELECT id, username, encrypted_password, rating FROM users WHERE username = $1", login.Username).Scan(&user.ID, &user.Username, &encryptedPassword, &user.Rating)
		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			}
			return
		}

		err = bcrypt.CompareHashAndPassword(encryptedPassword, []byte(login.Password))
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			return
		}

		session := sessions.Default(c)
		session.Set("user_id", user.ID)
		session.Save()

		c.JSON(http.StatusOK, user)
	})

	r.GET("/api/user/most-rated", func(c *gin.Context) {
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		perpage, _ := strconv.Atoi(c.DefaultQuery("perPage", "10"))

		offset := (page - 1) * perpage

		rows, err := db.Query("SELECT id, username, rating FROM users ORDER BY rating DESC LIMIT $1 OFFSET $2", perpage, offset)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		var users []User
		for rows.Next() {
			var id string
			var username string
			var rating int
			rows.Scan(&id, &username, &rating)
			users = append(users, User{id, username, rating})
		}
		c.JSON(http.StatusOK, users)
	})
}
