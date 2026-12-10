import React, { useMemo, useState } from "react";
import { adminApi } from "../../api/adminApi";
import { useApiQuery } from "../../hooks/useApiQuery";
import LoadingState from "../../components/common/LoadingState";
import ErrorBanner from "../../components/common/ErrorBanner";

const MODERATION_TABS = ["pending", "approved", "rejected"];

export default function AdminReviews() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [busyId, setBusyId] = useState("");
  const [actionError, setActionError] = useState("");

  const { data, loading, error, refetch } = useApiQuery(
    () => adminApi.getAdminReviews(),
    []
  );

  const reviews = useMemo(() => {
    const list = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.reviews)
      ? data.reviews
      : Array.isArray(data)
      ? data
      : [];
    return list.filter((r) => r.status === statusFilter);
  }, [data, statusFilter]);

  const handleModerate = async (id, status) => {
    try {
      setBusyId(id);
      setActionError("");
      await adminApi.moderateReview(id, { status });
      await refetch();
    } catch (err) {
      setActionError(err?.message || "Failed to moderate review.");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (id) => {
    try {
      setBusyId(id);
      setActionError("");
      await adminApi.deleteReview(id);
      await refetch();
    } catch (err) {
      setActionError(err?.message || "Failed to delete review.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Review Moderation
        </h1>
        <p className="text-sm text-[#1F2624]/75 mt-1">
          All patient reviews enter as pending until approved by clinic staff.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {MODERATION_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
              statusFilter === tab
                ? "bg-[#1F2624] text-[#FCFAF6]"
                : "border border-[#B99B72]/40 bg-white text-[#1F2624] hover:bg-[#DCEAE5]/65"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <ErrorBanner message={error || actionError} onRetry={error ? refetch : undefined} />

      {loading ? (
        <LoadingState message="Loading patient reviews..." />
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-[#B99B72]/30 bg-white p-8 text-center text-sm text-[#1F2624]/75">
          No {statusFilter} reviews.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <article
              key={rev._id}
              className="rounded-2xl border border-[#B99B72]/30 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">
                    {rev.patientName || "Patient"} · {rev.rating}/5
                  </h2>
                  <p className="text-xs text-[#1F2624]/70">
                    {rev.treatmentCategory || "General Care"} · Consent:{" "}
                    {rev.consentToPublish ? "Verified" : "Not Given"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {rev.status !== "approved" && (
                    <button
                      type="button"
                      disabled={busyId === rev._id}
                      onClick={() => handleModerate(rev._id, "approved")}
                      className="rounded-full bg-[#1F2624] px-3.5 py-1.5 text-xs font-semibold text-[#FCFAF6] hover:bg-[#141918] disabled:opacity-50"
                    >
                      Approve
                    </button>
                  )}
                  {rev.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={busyId === rev._id}
                      onClick={() => handleModerate(rev._id, "rejected")}
                      className="rounded-full border border-[#B99B72]/50 px-3.5 py-1.5 text-xs font-semibold hover:bg-[#DCEAE5]/65 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === rev._id}
                    onClick={() => handleDelete(rev._id)}
                    className="rounded-full border border-[#B99B72]/50 px-3.5 py-1.5 text-xs font-semibold hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#1F2624]/85">
                {rev.comment || rev.reviewText}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
