package handlers

import (
	"database/sql"
	"net/http"

	"github.com/gin-gonic/gin"
)

func SetupAdminRoutes(r *gin.Engine, db *sql.DB) {
	r.GET("/admin/problem/:id", func(c *gin.Context) {
		id := c.Param("id")

		var problem Problem
		err := db.QueryRow("SELECT name, description, format, answer, hidden FROM problems WHERE id = $1", id).Scan(
			&problem.Name, &problem.Description, &problem.Format, &problem.Answer, &problem.Hidden)
		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusNotFound, gin.H{"error": "Problem not found"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			}
			return
		}

		c.JSON(http.StatusOK, problem)
	})

	r.POST("/admin/problem", func(c *gin.Context) {
		var problem Problem
		if err := c.BindJSON(&problem); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		_, err := db.Exec("INSERT INTO problems (name, description, format, answer, hidden) VALUES ($1, $2, $3, $4, $5)",
			problem.Name, problem.Description, problem.Format, problem.Answer, problem.Hidden)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Problem was created successfully"})
	})

	r.PUT("/admin/problem/:id", func(c *gin.Context) {
		id := c.Param("id")
		var problem Problem
		if err := c.BindJSON(&problem); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		_, err := db.Exec("UPDATE problems SET name = $1, description = $2, format = $3, answer = $4, hidden = $5 WHERE id = $6",
			problem.Name, problem.Description, problem.Format, problem.Answer, problem.Hidden, id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Problem was edited successfully"})
	})

	r.DELETE("/admin/problem/:id", func(c *gin.Context) {
		id := c.Param("id")
		_, err := db.Exec("DELETE FROM problems WHERE id = $1", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, gin.H{"message": "Problem deleted successfully"})
	})

	r.GET("/admin/contest/:id", func(c *gin.Context) {
		id := c.Param("id")

		var contest Contest
		err := db.QueryRow("SELECT name, description, max_rating, start_time, duration FROM contests WHERE id = $1", id).Scan(
			&contest.Name, &contest.Description, &contest.MaxRating, &contest.StartTime, &contest.Duration)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		rows, err := db.Query("SELECT problem_id FROM contest_problems WHERE contest_id = $1 ORDER BY position ASC", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		var problems []string
		for rows.Next() {
			var problemID string
			if err := rows.Scan(&problemID); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			problems = append(problems, problemID)
		}

		contest.Problems = problems

		c.JSON(http.StatusOK, contest)
	})

	r.POST("/admin/contest", func(c *gin.Context) {
		var contest Contest
		if err := c.BindJSON(&contest); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		tx, err := db.Begin()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer tx.Rollback()

		// Checking if problem IDs are valid and distinct
		problemSet := make(map[string]struct{})
		for _, problemID := range contest.Problems {
			if _, exists := problemSet[problemID]; exists {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Duplicate problem ID found"})
				return
			}
			problemSet[problemID] = struct{}{}

			var exists bool
			err := tx.QueryRow("SELECT EXISTS(SELECT 1 FROM problems WHERE id = $1)", problemID).Scan(&exists)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			if !exists {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Problem with ID " + problemID + " does not exist"})
				return
			}
		}

		var contestID int
		err = tx.QueryRow("INSERT INTO contests (name, description, max_rating, start_time, duration) VALUES ($1, $2, $3, $4, $5) RETURNING id",
			contest.Name, contest.Description, contest.MaxRating, contest.StartTime, contest.Duration).Scan(&contestID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		for num, problemID := range contest.Problems {
			_, err := tx.Exec("INSERT INTO contest_problems (contest_id, problem_id, position) VALUES ($1, $2, $3)",
				contestID, problemID, num+1)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
		}

		err = tx.Commit()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Contest was created successfully"})
	})

	r.PUT("/admin/contest/:id", func(c *gin.Context) {
		id := c.Param("id")
		var contest Contest
		if err := c.BindJSON(&contest); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		tx, err := db.Begin()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer tx.Rollback()

		// Checking if problem IDs are valid and distinct
		problemSet := make(map[string]struct{})
		for _, problemID := range contest.Problems {
			if _, exists := problemSet[problemID]; exists {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Duplicate problem ID found"})
				return
			}
			problemSet[problemID] = struct{}{}

			var exists bool
			err := tx.QueryRow("SELECT EXISTS(SELECT 1 FROM problems WHERE id = $1)", problemID).Scan(&exists)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			if !exists {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Problem with ID " + problemID + " does not exist"})
				return
			}
		}

		_, err = tx.Exec("UPDATE contests SET name = $1, description = $2, max_rating = $3, start_time = $4, duration = $5 WHERE id = $6",
			contest.Name, contest.Description, contest.MaxRating, contest.StartTime, contest.Duration, id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		_, err = tx.Exec("DELETE FROM contest_problems WHERE contest_id = $1", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		for num, problemID := range contest.Problems {
			_, err := tx.Exec("INSERT INTO contest_problems (contest_id, problem_id, position) VALUES ($1, $2, $3)",
				id, problemID, num+1)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
		}

		err = tx.Commit()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Contest was updated successfully"})
	})

	r.DELETE("/admin/contest/:id", func(c *gin.Context) {
		id := c.Param("id")

		_, err := db.Exec("DELETE FROM contest_problems WHERE contest_id = $1", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		_, err = db.Exec("DELETE FROM contests WHERE id = $1", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Contest was deleted successfully"})
	})

	r.PUT("/admin/user/:id", func(c *gin.Context) {
		id := c.Param("id")
		var user UserEdition
		if err := c.BindJSON(&user); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		_, err := db.Exec("UPDATE users SET username = $1, rating = $2 WHERE id = $3",
			user.Username, user.Rating, id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "User info was edited successfully"})
	})

	r.DELETE("/admin/user/:id", func(c *gin.Context) {
		id := c.Param("id")

		tx, err := db.Begin()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer tx.Rollback()

		_, err = tx.Exec("DELETE FROM users WHERE id = $1", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		_, err = tx.Exec("DELETE FROM http_sessions WHERE data LIKE $1", "%"+id+"%")
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		err = tx.Commit()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "User and all related sessions were deleted successfully"})
	})
}
