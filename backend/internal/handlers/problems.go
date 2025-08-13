package handlers

import (
	"database/sql"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func getStatus(userID, problemID string, db *sql.DB) int {
	if userID == "" {
		return 1
	}
	var attempted, solved bool
	err := db.QueryRow("SELECT attempted, solved FROM problem_attempts WHERE user_id = $1 AND problem_id = $2", userID, problemID).Scan(&attempted, &solved)
	if err != nil {
		return 1
	}
	if solved {
		return 2
	} else if attempted {
		return 0
	}
	return 1
}

func SetupProblemRoutes(r *gin.Engine, db *sql.DB) {
	r.GET("/api/problem", func(c *gin.Context) {
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		perPage, _ := strconv.Atoi(c.DefaultQuery("perPage", "10"))

		userID := checkAuthentication(c)

		offset := (page - 1) * perPage

		rows, err := db.Query("SELECT id, name FROM problems WHERE hidden = FALSE LIMIT $1 OFFSET $2", perPage, offset)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		var problems []ProblemCard
		for rows.Next() {
			var id, name string
			if err := rows.Scan(&id, &name); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			problems = append(problems, ProblemCard{id, name, getStatus(userID, id, db)})
		}
		c.JSON(http.StatusOK, problems)
	})

	r.GET("/api/problem/:id", func(c *gin.Context) {
		id := c.Param("id")
		contestID := c.DefaultQuery("contestID", "")

		userID := checkAuthentication(c)

		var problem Problem
		err := db.QueryRow("SELECT id, name, description, format, answer, hidden FROM problems WHERE id = $1", id).Scan(
			&problem.ID, &problem.Name, &problem.Description, &problem.Format, &problem.Answer, &problem.Hidden)
		if err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		if contestID != "" {
			if !isContestAvailableCheck(c, db, contestID) {
				return
			}
			problem.Status = getStatus(userID, id, db)
			c.JSON(http.StatusOK, problem)
			return
		}
		if problem.Hidden {
			c.JSON(http.StatusForbidden, gin.H{"error": "Problem is not available"})
			return
		}
		problem.Status = getStatus(userID, id, db)
		c.JSON(http.StatusOK, problem)
	})

	r.PATCH("/api/problem/:id/check-answer", func(c *gin.Context) {
		id := c.Param("id")
		var request struct {
			Answer string `json:"answer"`
		}
		if err := c.BindJSON(&request); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		userID := checkAuthentication(c)
		if userID == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Not authorized"})
			return
		}

		tx, err := db.Begin()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer tx.Rollback()

		var attempted, solved bool
		err = tx.QueryRow("SELECT attempted, solved FROM problem_attempts WHERE user_id = $1 AND problem_id = $2",
			userID, id).Scan(&attempted, &solved)
		if err != nil {
			if err != sql.ErrNoRows {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			attempted, solved = false, false
		}

		if attempted {
			if solved {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Problem is already solved"})
			} else {
				c.JSON(http.StatusBadRequest, gin.H{"error": "No more attempts on this problem"})
			}
			return
		}

		var correctAnswer string
		err = tx.QueryRow("SELECT answer FROM problems WHERE id = $1", id).Scan(&correctAnswer)
		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusNotFound, gin.H{"error": "Problem not found"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			}
			return
		}

		attempted = true
		solved = (request.Answer == correctAnswer)
		_, err = tx.Exec("INSERT INTO problem_attempts (problem_id, user_id, attempted, solved) VALUES ($1, $2, $3, $4) ON CONFLICT (problem_id, user_id) DO UPDATE SET attempted = $3, solved = $4",
			id, userID, attempted, solved)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		err = tx.Commit()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"correct": solved})
	})
}
