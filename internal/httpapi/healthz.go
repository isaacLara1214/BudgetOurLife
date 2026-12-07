package httpapi

import (
	"context"
	"net/http"
	"time"
)

// healthResponse matches the Health schema in api/openapi.yaml.
type healthResponse struct {
	Status       string     `json:"status"`   // "ok" or "degraded"
	Database     string     `json:"database"` // "ok" or "unreachable"
	DatabaseTime *time.Time `json:"databaseTime,omitempty"`
}

// handleHealthz reports whether the API is up and can reach Postgres.
// Docker and the web app use it. 503 means the API runs but the DB doesn't.
//
// The handler is built by a function so it can capture its dependencies
// (here the Querier) without globals. Later handlers follow this pattern.
func handleHealthz(q Querier) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
		defer cancel()

		dbTime, err := q.DatabaseTime(ctx)
		if err != nil {
			writeJSON(w, http.StatusServiceUnavailable, healthResponse{
				Status:   "degraded",
				Database: "unreachable",
			})
			return
		}
		writeJSON(w, http.StatusOK, healthResponse{
			Status:       "ok",
			Database:     "ok",
			DatabaseTime: &dbTime,
		})
	}
}
