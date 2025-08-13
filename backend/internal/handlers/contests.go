package handlers

import (
	"database/sql"
	"net/http"
	"sort"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

func isContestAvailable(c *gin.Context, startTime string) bool {
	now := time.Now()
	contestTime, err := time.ParseInLocation("2006-01-02T15:04:05Z", startTime, time.UTC)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return false
	}
	contestTime = contestTime.Add(-3 * time.Hour)
	if contestTime.After(now) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Contest has not started yet"})
		return false
	}
	return true
}

func isContestAvailableCheck(c *gin.Context, db *sql.DB, contestID string) bool {
	var startTime string
	err := db.QueryRow("SELECT start_time FROM contests WHERE id = $1", contestID).Scan(&startTime)
	if err != nil {
		if err == sql.ErrNoRows {
			c.JSON(http.StatusNotFound, gin.H{"error": "Contest not found"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		}
		return false
	}
	return isContestAvailable(c, startTime)
}

func SetupContestRoutes(r *gin.Engine, db *sql.DB) {
	r.GET("/api/contest", func(c *gin.Context) {
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		perPage, _ := strconv.Atoi(c.DefaultQuery("perPage", "10"))

		offset := (page - 1) * perPage

		rows, err := db.Query("SELECT id, name, max_rating, start_time, duration FROM contests LIMIT $1 OFFSET $2", perPage, offset)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		contests := []ContestInfo{}
		for rows.Next() {
			var contest ContestInfo
			if err := rows.Scan(&contest.ID, &contest.Name, &contest.MaxRating, &contest.StartTime, &contest.Duration); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			contests = append(contests, contest)
		}

		c.JSON(http.StatusOK, contests)
	})

	r.GET("/api/contest/ongoing", func(c *gin.Context) {
		now := time.Now()
		rows, err := db.Query("SELECT id, name, max_rating, start_time, duration FROM contests WHERE start_time <= $1 AND start_time + interval '1 minute' * duration > $1", now)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		contests := []ContestInfo{}
		for rows.Next() {
			var contest ContestInfo
			if err := rows.Scan(&contest.ID, &contest.Name, &contest.MaxRating, &contest.StartTime, &contest.Duration); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			contests = append(contests, contest)
		}

		c.JSON(http.StatusOK, contests)
	})

	r.GET("/api/contest/upcoming", func(c *gin.Context) {
		now := time.Now()
		rows, err := db.Query("SELECT id, name, max_rating, start_time, duration FROM contests WHERE start_time > $1", now)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		contests := []ContestInfo{}
		for rows.Next() {
			var contest ContestInfo
			if err := rows.Scan(&contest.ID, &contest.Name, &contest.MaxRating, &contest.StartTime, &contest.Duration); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			contests = append(contests, contest)
		}

		c.JSON(http.StatusOK, contests)
	})

	r.GET("/api/contest/finished", func(c *gin.Context) {
		page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
		perPage, _ := strconv.Atoi(c.DefaultQuery("perPage", "10"))

		offset := (page - 1) * perPage
		now := time.Now()

		rows, err := db.Query("SELECT id, name, max_rating, start_time, duration FROM contests WHERE start_time + interval '1 minute' * duration <= $1 LIMIT $2 OFFSET $3", now, perPage, offset)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		var contests []ContestInfo
		for rows.Next() {
			var contest ContestInfo
			if err := rows.Scan(&contest.ID, &contest.Name, &contest.MaxRating, &contest.StartTime, &contest.Duration); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			contests = append(contests, contest)
		}

		c.JSON(http.StatusOK, contests)
	})

	r.GET("/api/contest/:id", func(c *gin.Context) {
		id := c.Param("id")
		if !isContestAvailableCheck(c, db, id) {
			return
		}
		var contest ContestInfo
		err := db.QueryRow("SELECT id, name, description, max_rating, start_time, duration FROM contests WHERE id = $1", id).Scan(
			&contest.ID, &contest.Name, &contest.Description, &contest.MaxRating, &contest.StartTime, &contest.Duration)
		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusNotFound, gin.H{"error": "Contest not found"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			}
			return
		}

		c.JSON(http.StatusOK, contest)
	})

	r.GET("/api/contest/:id/info", func(c *gin.Context) {
		id := c.Param("id")
		var contestInfo ContestInfo
		err := db.QueryRow(`
			SELECT id, name, description, max_rating, start_time, duration 
			FROM contests 
			WHERE id = $1`, id).Scan(&contestInfo.ID, &contestInfo.Name, &contestInfo.Description, &contestInfo.MaxRating, &contestInfo.StartTime, &contestInfo.Duration)
		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusNotFound, gin.H{"error": "Contest not found"})
			} else {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			}
			return
		}

		c.JSON(http.StatusOK, contestInfo)
	})

	r.GET("/api/contest/:id/problems", func(c *gin.Context) {
		id := c.Param("id")

		userID := checkAuthentication(c)

		problems := []ProblemCard{}
		rows, err := db.Query("SELECT id, name FROM problems WHERE id IN (SELECT problem_id FROM contest_problems WHERE contest_id = $1)", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		if !isContestAvailableCheck(c, db, id) {
			return
		}

		for rows.Next() {
			var problem ProblemCard
			if err := rows.Scan(&problem.ID, &problem.Name); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			problem.Status = getStatus(userID, problem.ID, db)
			problems = append(problems, problem)
		}

		c.JSON(http.StatusOK, problems)
	})

	r.GET("/api/contest/:id/results", func(c *gin.Context) {
		id := c.Param("id")

		rows, err := db.Query(`
            SELECT u.username, u.rating, cp.points, pa.problem_id, pa.solved
            FROM contest_participants cp
            JOIN users u ON cp.user_id = u.id
            LEFT JOIN problem_attempts pa ON cp.user_id = pa.user_id
            WHERE cp.contest_id = $1
            ORDER BY cp.points DESC`, id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()

		results := make(map[string]*ContestResult)
		for rows.Next() {
			var username string
			var rating, points int
			var problemID sql.NullString
			var solved sql.NullBool

			if err := rows.Scan(&username, &rating, &points, &problemID, &solved); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}

			if _, exists := results[username]; !exists {
				results[username] = &ContestResult{
					Username: username,
					Rating:   rating,
					Points:   points,
					Problems: make(map[string]bool),
				}
			}

			if problemID.Valid && solved.Valid {
				results[username].Problems[problemID.String] = solved.Bool
			}
		}
		var sortedResults []ContestResult
		for _, result := range results {
			sortedResults = append(sortedResults, *result)
		}
		sort.Slice(sortedResults, func(i, j int) bool {
			return sortedResults[i].Points > sortedResults[j].Points
		})

		rows, err = db.Query("SELECT problem_id FROM contest_problems WHERE contest_id = $1 ORDER BY position ASC", id)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer rows.Close()
		problems := make([]string, 0)
		for rows.Next() {
			var problemID string
			if err := rows.Scan(&problemID); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			problems = append(problems, problemID)
		}

		c.JSON(http.StatusOK, gin.H{"results": sortedResults, "problems": problems})
	})

	r.GET("/api/contest/:id/check-registration", func(c *gin.Context) {
		id := c.Param("id")

		userID := checkAuthentication(c)
		if userID == "" {
			c.JSON(http.StatusOK, gin.H{"registered": false})
			return
		}

		var registered bool
		err := db.QueryRow("SELECT EXISTS(SELECT 1 FROM contest_participants WHERE contest_id = $1 AND user_id = $2)", id, userID).Scan(&registered)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"registered": registered})
	})

	r.POST("/api/contest/:id/register", func(c *gin.Context) {
		id := c.Param("id")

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

		/* If contest has ended, can't register */
		var startTime time.Time
		var duration int
		err = tx.QueryRow("SELECT start_time, duration FROM contests WHERE id = $1", id).Scan(
			&startTime, &duration)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		contestEndTime := startTime.Add(time.Minute * time.Duration(duration))
		currentTime := time.Now().Add(3 * time.Hour)
		if currentTime.After((contestEndTime)) {
			c.JSON(http.StatusForbidden, gin.H{"error": "Contest has ended"})
			return
		}

		/* Do not register twice */
		var alreadyRegistered bool
		err = tx.QueryRow("SELECT EXISTS(SELECT 1 FROM contest_participants WHERE contest_id = $1 AND user_id = $2)",
			id, userID).Scan(&alreadyRegistered)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if alreadyRegistered {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Already registered for the contest"})
			return
		}

		/* Rating check */
		var maxRating int
		err = tx.QueryRow("SELECT max_rating FROM contests WHERE id = $1", id).Scan(&maxRating)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		var userRating int
		err = tx.QueryRow("SELECT rating FROM users WHERE id = $1", userID).Scan(&userRating)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		if userRating >= maxRating {
			c.JSON(http.StatusForbidden, gin.H{"error": "User rating exceeds contest's maximum rating"})
			return
		}

		_, err = tx.Exec("INSERT INTO contest_participants (contest_id, user_id) VALUES ($1, $2)",
			id, userID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		err = tx.Commit()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Participant registered successfully"})
	})

	r.PATCH("/api/contest/:id/problem/:problemId/check-answer", func(c *gin.Context) {
		id := c.Param("id")
		problemId := c.Param("problemId")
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
			userID, problemId).Scan(&attempted, &solved)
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

		// If contest is ongoing, we need to check
		// participant's registration
		var startTime time.Time
		var duration int
		err = tx.QueryRow("SELECT start_time, duration FROM contests WHERE id = $1", id).Scan(
			&startTime, &duration)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		contestEndTime := startTime.Add(time.Minute * time.Duration(duration))
		currentTime := time.Now().Add(3 * time.Hour)
		contestOngoing := !currentTime.Before(startTime) && !currentTime.After(contestEndTime)
		if contestOngoing {
			// Contest is ongoing
			// Checking participant's registration
			var participantRegistered bool
			err = tx.QueryRow("SELECT EXISTS(SELECT 1 FROM contest_participants WHERE contest_id = $1 AND user_id = $2)",
				id, userID).Scan(&participantRegistered)
			if err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			if !participantRegistered {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Must be registered for the contest"})
				return
			}
		}

		var correctAnswer string
		err = tx.QueryRow("SELECT answer FROM problems WHERE id = $1", problemId).Scan(&correctAnswer)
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
			problemId, userID, attempted, solved)
		if err != nil {
			if err != sql.ErrNoRows {
				c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
				return
			}
			attempted, solved = false, false
		}

		// Recalculate points if contest is ongoing
		if solved && contestOngoing {

			minutesPassed := int(currentTime.Sub(startTime).Minutes())
			points := 1000 - 5*minutesPassed

			_, err := tx.Exec("UPDATE contest_participants SET points = points + $3 WHERE contest_id = $1 AND user_id = $2",
				id, userID, points)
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

		c.JSON(http.StatusOK, gin.H{"correct": solved})
	})
}
