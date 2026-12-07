-- Bootstrap migration: proves the migration pipeline works end to end.
-- The real schema starts in the next migration (PER-63: sync version
-- sequence + trigger), written by Isaac.

-- +goose Up
COMMENT ON SCHEMA public IS 'BudgetOurLife';

-- +goose Down
COMMENT ON SCHEMA public IS 'standard public schema';
