package handlers

/* User */

type User struct {
	ID       string `json:"id"`
	Username string `json:"username"`
	Rating   int    `json:"rating"`
}

type UserEdition struct {
	Username string `json:"username"`
	Rating   int    `json:"rating"`
}

type UserCredentials struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

/* Problem */

type Problem struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Format      string `json:"format"`
	Answer      string `json:"answer"`
	Status      int    `json:"status"`
	Hidden      bool   `json:"hidden"`
}

type ProblemCard struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Status int    `json:"status"`
}

/* Contest */

type Contest struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Description string   `json:"description"`
	MaxRating   int      `json:"maxRating"`
	StartTime   string   `json:"startTime"`
	Duration    int      `json:"duration"`
	Problems    []string `json:"problems"`
	Status      string   `json:"status"`
}

type ContestResult struct {
	Username string          `json:"username"`
	Rating   int             `json:"rating"`
	Points   int             `json:"points"`
	Problems map[string]bool `json:"problems"`
}

type ContestInfo struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	MaxRating   int    `json:"maxRating"`
	StartTime   string `json:"startTime"`
	Duration    int    `json:"duration"`
}
