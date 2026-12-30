"use server";

import { prisma } from "@/lib/db";
import { activeChairWhere, activePaperWhere } from "@/lib/conference";
import { revalidatePath } from "next/cache";
import { withAdminAuth } from "@/lib/safe-action";
import { z } from "zod";

const assignSchema = z.object({
  paperId: z.string().min(1, "Paper ID required"),
  chairId: z.string().min(1, "Chair ID required"),
});

export const assignPaper = withAdminAuth(async (user, paperId: string, chairId: string) => {
  try {
    const parsed = assignSchema.safeParse({ paperId, chairId });
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map(e => e.message).join(", ") };
    }

    // Verify the paper belongs to the active conference
    const targetPaper = await prisma.paper.findFirst({
      where: { id: parsed.data.paperId, ...activePaperWhere() },
      select: { id: true }
    });
    if (!targetPaper) {
      return { success: false, error: "Target paper not found in the active conference." };
    }

    // Verify the chair exists and is an active SESSION_CHAIR in the active conference
    const chair = await prisma.user.findFirst({
      where: { id: parsed.data.chairId, ...activeChairWhere(), status: "ACTIVE" },
      select: { id: true }
    });
    if (!chair) {
      return { success: false, error: "Target chair not found or is not an active session chair." };
    }

    // Allow up to 2 co-chairs per paper in the active conference
    const activeAssignments = await prisma.paperAssignment.findMany({
      where: { paperId: parsed.data.paperId, status: "ACTIVE" },
      select: { chairId: true }
    });

    const alreadyAssigned = activeAssignments.some(a => a.chairId === parsed.data.chairId);
    if (!alreadyAssigned && activeAssignments.length >= 2) {
      return { success: false, error: "This paper already has two co-chairs assigned. Maximum two co-chairs per paper are allowed." };
    }

    const existing = await prisma.paperAssignment.findUnique({
      where: { paperId_chairId: { paperId: parsed.data.paperId, chairId: parsed.data.chairId } }
    });

    if (existing) {
      if (existing.status === "REMOVED") {
        await prisma.paperAssignment.update({
          where: { id: existing.id },
          data: { status: "ACTIVE" }
        });
      } else {
        return { success: false, error: "Paper is already assigned to this chair." };
      }
    } else {
      await prisma.paperAssignment.create({
        data: { paperId: parsed.data.paperId, chairId: parsed.data.chairId, status: "ACTIVE" }
      });
    }

    const paper = await prisma.paper.findUnique({ where: { id: parsed.data.paperId } });
    if (paper && paper.status === "UNASSIGNED") {
      await prisma.paper.update({ where: { id: parsed.data.paperId }, data: { status: "ASSIGNED" } });
    }

    try {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "PAPER_ASSIGNED",
          entityType: "PAPER_ASSIGNMENT",
          entityId: `${parsed.data.paperId}_${parsed.data.chairId}`,
          metadata: `Paper ${parsed.data.paperId} assigned to chair ${parsed.data.chairId}`
        }
      });
    } catch {
      // non-critical
    }

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/papers");
    revalidatePath(`/admin/papers/${parsed.data.paperId}`);
    return { success: true };
  } catch (err: any) {
    console.error("assignPaper error:", err);
    return { success: false, error: err.message || "Failed to assign paper" };
  }
});

export const removeAssignment = withAdminAuth(async (user, paperId: string, chairId: string) => {
  try {
    const parsed = assignSchema.safeParse({ paperId, chairId });
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map(e => e.message).join(", ") };
    }

    const targetPaper = await prisma.paper.findFirst({
      where: { id: parsed.data.paperId, ...activePaperWhere() },
      select: { id: true }
    });
    if (!targetPaper) {
      return { success: false, error: "Target paper not found in the active conference." };
    }

    await prisma.paperAssignment.delete({
      where: { paperId_chairId: { paperId: parsed.data.paperId, chairId: parsed.data.chairId } }
    });

    const activeAssignments = await prisma.paperAssignment.count({
      where: { paperId: parsed.data.paperId, status: "ACTIVE" }
    });

    if (activeAssignments === 0) {
      const paper = await prisma.paper.findUnique({ where: { id: parsed.data.paperId } });
      if (paper && paper.status === "ASSIGNED") {
        await prisma.paper.update({ where: { id: parsed.data.paperId }, data: { status: "UNASSIGNED" } });
      }
    }

    try {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "PAPER_REASSIGNED",
          entityType: "PAPER_ASSIGNMENT",
          entityId: `${parsed.data.paperId}_${parsed.data.chairId}`,
          metadata: `Assignment removed: paper ${parsed.data.paperId} from chair ${parsed.data.chairId}`
        }
      });
    } catch {
      // non-critical
    }

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/papers");
    revalidatePath(`/admin/papers/${parsed.data.paperId}`);
    return { success: true };
  } catch (err: any) {
    console.error("removeAssignment error:", err);
    return { success: false, error: err.message || "Failed to remove assignment" };
  }
});
