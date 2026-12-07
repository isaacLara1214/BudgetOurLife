-- name: DatabaseTime :one
-- DatabaseTime returns the database server's clock. Used by /api/healthz.
SELECT now()::timestamptz AS now;
