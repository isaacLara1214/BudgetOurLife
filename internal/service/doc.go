// Package service holds the business rules of the app.
//
// Each service function takes plain Go values, checks the rules from the
// Data Model note (splits add up, transfers sum to zero, visibility, ...),
// and runs its SQL through dbgen inside one database transaction.
//
// Both the REST handlers and the sync push endpoint call these functions,
// so there is exactly one write path. Empty until Phase 2.
package service
