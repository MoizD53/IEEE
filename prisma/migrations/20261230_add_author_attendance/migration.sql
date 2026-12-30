-- Additive, non-destructive migration for AuthorAttendance (GSCON 2027)
-- NOTE: Prisma 5.22 schema.prisma cannot represent SQLite partial WHERE indexes.
-- Do NOT run `prisma db push` blindly against production without preserving
-- AuthorAttendance_active_absent_key below.

CREATE TABLE IF NOT EXISTS "AuthorAttendance" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "conferenceId" TEXT NOT NULL DEFAULT 'gscon-2027',
  "paperId" TEXT NOT NULL,
  "authorName" TEXT NOT NULL,
  "markedById" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'ABSENT',
  "notes" TEXT,
  "markedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "correctedById" TEXT,
  "correctedAt" DATETIME,
  "correctionNote" TEXT,
  CONSTRAINT "AuthorAttendance_paperId_fkey" FOREIGN KEY ("paperId") REFERENCES "Paper" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AuthorAttendance_markedById_fkey" FOREIGN KEY ("markedById") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "AuthorAttendance_correctedById_fkey" FOREIGN KEY ("correctedById") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Prevents duplicate active ABSENT rows while preserving full CORRECTED history
CREATE UNIQUE INDEX IF NOT EXISTS "AuthorAttendance_active_absent_key"
  ON "AuthorAttendance"("conferenceId", "paperId", "authorName")
  WHERE "status" = 'ABSENT';

CREATE INDEX IF NOT EXISTS "AuthorAttendance_conferenceId_paperId_authorName_idx"
  ON "AuthorAttendance"("conferenceId", "paperId", "authorName");

CREATE INDEX IF NOT EXISTS "AuthorAttendance_conferenceId_idx"
  ON "AuthorAttendance"("conferenceId");

CREATE INDEX IF NOT EXISTS "AuthorAttendance_paperId_idx"
  ON "AuthorAttendance"("paperId");
