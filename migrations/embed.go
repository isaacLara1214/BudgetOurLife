// Package migrations embeds the goose SQL migrations into the Go binary,
// so the API and cmd/migrate can run them without the files on disk.
//
// New migration: make migrate-new name=create_households
// Files are numbered sequentially (00001_, 00002_, ...).
package migrations

import "embed"

//go:embed *.sql
var FS embed.FS
