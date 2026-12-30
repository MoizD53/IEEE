"use client";

import { useState } from "react";
import { correctAuthorAbsence } from "@/lib/actions/author-attendance";
import { useRouter } from "next/navigation";
import { CheckCircle2, UserX } from "lucide-react";

type AdminAttendanceRecord = {
  id: string;
  authorName: string;
  status: string;
  notes: string | null;
  markedAt: string;
  markedByName: string;
  correctedAt: string | null;
  correctedByName: string | null;
  correctionNote: string | null;
};

export default function AuthorAbsenceList({
  paperDisplayId,
  records,
}: {
  paperDisplayId: string;
  records: AdminAttendanceRecord[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCorrect = async (id: string) => {
    if (!reason.trim()) {
      setError("Correction reason is required.");
      return;
    }
    setLoading(true);
    setError(null);
    const res = await correctAuthorAbsence(id, reason.trim());
    setLoading(false);
    if (!res.success) {
      setError(res.error || "Failed to correct record.");
      return;
    }
    setEditingId(null);
    setReason("");
    router.refresh();
  };

  if (records.length === 0) {
    return (
      <div className="text-center p-6 bg-slate-50 border border-dashed border-slate-300 rounded-2xl">
        <p className="text-sm font-medium text-slate-500">No author absence records.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {records.map((r) => (
        <div
          key={r.id}
          className={`p-4 rounded-xl border ${
            r.status === "ABSENT"
              ? "bg-rose-50/60 border-rose-200"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                {r.status === "ABSENT" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                    <UserX size={11} /> Author Absent
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 size={11} /> Corrected
                  </span>
                )}
                <span className="text-xs font-mono text-slate-500">{paperDisplayId}</span>
              </div>
              <div className="font-bold text-slate-900 mt-1">{r.authorName}</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Marked by {r.markedByName} on {new Date(r.markedAt).toLocaleString()}
              </div>
              {r.notes && (
                <div className="text-xs text-slate-700 mt-1 italic">Note: {r.notes}</div>
              )}
              {r.status === "CORRECTED" && (
                <div className="text-xs text-emerald-700 mt-1.5">
                  Corrected by {r.correctedByName} on{" "}
                  {r.correctedAt ? new Date(r.correctedAt).toLocaleString() : ""} —{" "}
                  {r.correctionNote}
                </div>
              )}
            </div>

            {r.status === "ABSENT" && editingId !== r.id && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(r.id);
                  setReason("");
                  setError(null);
                }}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 font-medium cursor-pointer self-start sm:self-center"
              >
                Correct Record
              </button>
            )}
          </div>

          {editingId === r.id && (
            <div className="mt-3 pt-3 border-t border-rose-200 space-y-2">
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for correcting this absence record..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleCorrect(r.id)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Saving..." : "Save Correction"}
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
