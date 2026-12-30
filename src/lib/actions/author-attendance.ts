"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { withAdminAuth, withChairAuth } from "@/lib/safe-action";
import { ACTIVE_CONFERENCE_ID, activePaperWhere } from "@/lib/conference";
import { z } from "zod";

const markAbsentSchema = z.object({
  paperId: z.string().min(1, "Paper ID is required"),
  authorName: z.string().min(1, "Author name is required").max(300),
  notes: z.string().max(1000, "Remarks are too long").optional().default(""),
});

const correctAbsenceSchema = z.object({
  attendanceId: z.string().min(1, "Attendance ID is required"),
  correctionNote: z.string().min(1, "Correction reason is required").max(1000),
});

function parseAuthors(authorsField: string): string[] {
  return authorsField
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);
}

/**
 * Chair-only: mark a specific registered author of an assigned GSCON 2027 paper as absent.
 * Never modifies Paper.status, PaperAssignment, or Evaluation.
 */
export const markAuthorAbsent = withChairAuth(
  async (user, paperId: string, authorName: string, notes: string = "") => {
    try {
      const parsed = markAbsentSchema.safeParse({
        paperId: paperId?.trim(),
        authorName: authorName?.trim(),
        notes: notes?.trim() || "",
      });

      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.errors.map((e) => e.message).join(", "),
        };
      }

      const data = parsed.data;

      // 1. Verify paper belongs to active conference (gscon-2027)
      const paper = await prisma.paper.findFirst({
        where: { id: data.paperId, ...activePaperWhere() },
        select: { id: true, paperId: true, authors: true },
      });

      if (!paper) {
        return { success: false, error: "Paper not found in the active conference." };
      }

      // 2. Verify logged-in chair has an ACTIVE assignment to this paper
      const assignment = await prisma.paperAssignment.findUnique({
        where: {
          paperId_chairId: {
            paperId: paper.id,
            chairId: user.id,
          },
        },
        select: { status: true },
      });

      if (!assignment || assignment.status !== "ACTIVE") {
        return {
          success: false,
          error: "Forbidden: You are not assigned to this paper.",
        };
      }

      // 3. Verify exact author belongs to this paper's registered author list
      const registeredAuthors = parseAuthors(paper.authors);
      if (!registeredAuthors.includes(data.authorName)) {
        return {
          success: false,
          error: "Selected author is not in this paper's registered author list.",
        };
      }

      // 4. Duplicate check for an active ABSENT record (also enforced by partial unique index in DB)
      const existingActive = await prisma.authorAttendance.findFirst({
        where: {
          conferenceId: ACTIVE_CONFERENCE_ID,
          paperId: paper.id,
          authorName: data.authorName,
          status: "ABSENT",
        },
        select: { id: true },
      });

      if (existingActive) {
        return {
          success: false,
          error: `${data.authorName} is already marked absent for this paper.`,
        };
      }

      // Always INSERT a new row AND its AuditLog atomically in a single transaction
      const record = await prisma.$transaction(async (tx) => {
        const created = await tx.authorAttendance.create({
          data: {
            conferenceId: ACTIVE_CONFERENCE_ID,
            paperId: paper.id,
            authorName: data.authorName,
            markedById: user.id,
            status: "ABSENT",
            notes: data.notes || null,
          },
        });

        await tx.auditLog.create({
          data: {
            userId: user.id,
            action: "AUTHOR_MARKED_ABSENT",
            entityType: "AUTHOR_ATTENDANCE",
            entityId: created.id,
            metadata: `Paper ${paper.paperId} | Author: ${data.authorName}${data.notes ? ` | Note: ${data.notes}` : ""}`,
          },
        });

        return created;
      });

      revalidatePath("/chair/dashboard");
      revalidatePath("/chair/papers");
      revalidatePath("/admin/dashboard");
      revalidatePath(`/admin/papers/${paper.id}`);
      return { success: true, recordId: record.id };
    } catch (err: any) {
      if (err?.code === "P2002" || String(err?.message || "").includes("UNIQUE constraint failed")) {
        return {
          success: false,
          error: "This author is already marked absent for this paper.",
        };
      }
      console.error("markAuthorAbsent error:", err);
      return { success: false, error: err.message || "Failed to mark author absent" };
    }
  }
);

/**
 * Admin-only: correct an accidental author absence record without deleting history.
 * Sets status='CORRECTED' and preserves full audit trail.
 */
export const correctAuthorAbsence = withAdminAuth(
  async (user, attendanceId: string, correctionNote: string) => {
    try {
      const parsed = correctAbsenceSchema.safeParse({
        attendanceId: attendanceId?.trim(),
        correctionNote: correctionNote?.trim(),
      });

      if (!parsed.success) {
        return {
          success: false,
          error: parsed.error.errors.map((e) => e.message).join(", "),
        };
      }

      const existing = await prisma.authorAttendance.findFirst({
        where: {
          id: parsed.data.attendanceId,
          conferenceId: ACTIVE_CONFERENCE_ID,
        },
        include: { paper: { select: { id: true, paperId: true } } },
      });

      if (!existing) {
        return { success: false, error: "Attendance record not found in active conference." };
      }

      if (existing.status === "CORRECTED") {
        return { success: false, error: "This absence record has already been corrected." };
      }

      await prisma.$transaction(async (tx) => {
        await tx.authorAttendance.update({
          where: { id: existing.id },
          data: {
            status: "CORRECTED",
            correctedById: user.id,
            correctedAt: new Date(),
            correctionNote: parsed.data.correctionNote,
          },
        });

        await tx.auditLog.create({
          data: {
            userId: user.id,
            action: "AUTHOR_ABSENCE_CORRECTED",
            entityType: "AUTHOR_ATTENDANCE",
            entityId: existing.id,
            metadata: `Paper ${existing.paper.paperId} | Author: ${existing.authorName} | Reason: ${parsed.data.correctionNote}`,
          },
        });
      });

      revalidatePath("/chair/dashboard");
      revalidatePath("/chair/papers");
      revalidatePath("/admin/dashboard");
      revalidatePath(`/admin/papers/${existing.paper.id}`);
      return { success: true };
    } catch (err: any) {
      console.error("correctAuthorAbsence error:", err);
      return { success: false, error: err.message || "Failed to correct absence record" };
    }
  }
);
