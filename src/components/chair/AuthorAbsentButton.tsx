"use client";

import { useState } from "react";
import { UserX, X } from "lucide-react";
import { markAuthorAbsent } from "@/lib/actions/author-attendance";
import { useRouter } from "next/navigation";

type AttendanceItem = {
  id: string;
  authorName: string;
  status: string;
  notes: string | null;
  markedAt: string;
  markedByName: string;
};

interface AuthorAbsentButtonProps {
  paperId: string;
  paperDisplayId: string;
  authorsField: string;
  attendances: AttendanceItem[];
}

export default function AuthorAbsentButton({
  paperId,
  paperDisplayId,
  authorsField,
  attendances,
}: AuthorAbsentButtonProps) {
  const router = useRouter();
  const authors = authorsField
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

  const activeAbsentAuthors = new Set(
    attendances.filter((a) => a.status === "ABSENT").map((a) => a.authorName)
  );
  const availableAuthors = authors.filter((a) => !activeAbsentAuthors.has(a));

  const [open, setOpen] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState(availableAuthors[0] || authors[0] || "");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!selectedAuthor) {
      setError("Please select the absent author.");
      return;
    }
    setLoading(true);
    setError(null);
    const res = await markAuthorAbsent(paperId, selectedAuthor, notes);
    setLoading(false);
    if (!res.success) {
      setError(res.error || "Failed to mark author absent.");
      return;
    }
    setOpen(false);
    setNotes("");
    router.refresh();
  };

  return (
    <div className="flex flex-col items-start md:items-end gap-1.5">
      {attendances
        .filter((a) => a.status === "ABSENT")
        .map((a) => (
          <span
            key={a.id}
            title={`Marked by ${a.markedByName} on ${new Date(a.markedAt).toLocaleString()}${a.notes ? ` — ${a.notes}` : ""}`}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full"
          >
            <UserX size={11} />
            Author Absent: {a.authorName}
          </span>
        ))}

      {availableAuthors.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setSelectedAuthor(availableAuthors[0]);
            setError(null);
            setOpen(true);
          }}
          className="text-xs px-3 py-1.5 font-medium rounded-lg border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
        >
          Author Absent
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Mark Author Absent"
        >
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 text-left">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Mark Author Absent
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Paper <span className="font-mono font-semibold">{paperDisplayId}</span> — This records only the selected author as absent and does not change evaluations or assignments.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Absent Presenting Author
                </label>
                <select
                  value={selectedAuthor}
                  onChange={(e) => setSelectedAuthor(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  {availableAuthors.map((author) => (
                    <option key={author} value={author}>
                      {author}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Remarks (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  maxLength={1000}
                  placeholder="Optional note regarding author absence..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => setOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirm}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Saving..." : "Confirm Author Absent"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
