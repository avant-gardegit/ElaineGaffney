CREATE TABLE "contact_rate_limits" (
	"ip_hash" text PRIMARY KEY,
	"submissions" timestamp with time zone[] NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "contact_rate_limits_expires_at_idx" ON "contact_rate_limits" ("expires_at");