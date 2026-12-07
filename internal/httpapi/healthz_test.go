package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

// fakeQuerier lets tests decide what the "database" returns.
type fakeQuerier struct {
	now time.Time
	err error
}

func (f fakeQuerier) DatabaseTime(context.Context) (time.Time, error) { return f.now, f.err }

// Table-driven test: each case is a row, and the loop runs them as subtests.
// This is the standard Go testing style used across the project.
func TestHealthz(t *testing.T) {
	quiet := slog.New(slog.NewTextHandler(io.Discard, nil))

	tests := []struct {
		name         string
		db           fakeQuerier
		wantStatus   int
		wantDatabase string
	}{
		{"database reachable", fakeQuerier{now: time.Now()}, http.StatusOK, "ok"},
		{"database down", fakeQuerier{err: errors.New("connection refused")}, http.StatusServiceUnavailable, "unreachable"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			router := NewRouter(quiet, tt.db)
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/healthz", nil))

			if rec.Code != tt.wantStatus {
				t.Fatalf("status = %d, want %d", rec.Code, tt.wantStatus)
			}
			var body healthResponse
			if err := json.NewDecoder(rec.Body).Decode(&body); err != nil {
				t.Fatalf("decode body: %v", err)
			}
			if body.Database != tt.wantDatabase {
				t.Errorf("database = %q, want %q", body.Database, tt.wantDatabase)
			}
		})
	}
}

func TestUnknownRouteReturnsJSON404(t *testing.T) {
	quiet := slog.New(slog.NewTextHandler(io.Discard, nil))
	router := NewRouter(quiet, fakeQuerier{})

	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/nope", nil))

	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want 404", rec.Code)
	}
	if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
		t.Errorf("content-type = %q, want application/json", ct)
	}
}
