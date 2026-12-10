import React, { useMemo, useState } from "react";
import { adminApi } from "../../api/adminApi";
import { useApiQuery } from "../../hooks/useApiQuery";
import LoadingState from "../../components/common/LoadingState";
import ErrorBanner from "../../components/common/ErrorBanner";

const STATUS_TABS = ["all", "pending", "confirmed", "completed", "cancelled"];

export default function AdminAppointments() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [actionError, setActionError] = useState("");

  const { data, loading, error, refetch } = useApiQuery(
    () => adminApi.getAppointments(),
    []
  );

  const appointments = useMemo(() => {
    const list = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.appointments)
      ? data.appointments
      : Array.isArray(data)
      ? data
      : [];

    const q = search.trim().toLowerCase();
    return list.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.patientName?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.referenceCode?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [data, statusFilter, search]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      setUpdatingId(id);
      setActionError("");
      await adminApi.updateAppointmentStatus(id, { status: nextStatus });
      await refetch();
    } catch (err) {
      setActionError(err?.message || "Failed to update appointment status.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Appointments</h1>
          <p className="text-sm text-[#1F2624]/75 mt-1">
            Review incoming appointment requests and confirm or update slots.
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search patient, phone, or ref..."
          className="w-full sm:w-72 rounded-full border border-[#B99B72]/40 bg-white px-4 py-2 text-sm focus:outline-none focus:border-[#1F2624]"
        />
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
              statusFilter === status
                ? "bg-[#1F2624] text-[#FCFAF6]"
                : "border border-[#B99B72]/40 bg-white text-[#1F2624] hover:bg-[#DCEAE5]/65"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <ErrorBanner message={error || actionError} onRetry={error ? refetch : undefined} />

      {loading ? (
        <LoadingState message="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-[#B99B72]/30 bg-white p-8 text-center text-sm text-[#1F2624]/75">
          No appointments found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <article
              key={appt._id}
              className="rounded-2xl border border-[#B99B72]/30 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold">{appt.patientName}</h2>
                  {appt.referenceCode && (
                    <span className="rounded-full bg-[#DCEAE5]/65 px-2.5 py-0.5 text-[11px] font-semibold">
                      {appt.referenceCode}
                    </span>
                  )}
                  <span className="rounded-full border border-[#B99B72]/40 px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                    {appt.status}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#1F2624]/80">
                  {appt.phone} {appt.email ? `· ${appt.email}` : ""}
                </p>

                <p className="text-xs text-[#1F2624]/75">
                  <strong>Requested:</strong> {appt.preferredDate || "—"} ·{" "}
                  {appt.preferredTime || "—"} |{" "}
                  <strong>Dentist:</strong>{" "}
                  {appt.dentist?.name || appt.dentistName || "Any Available"} |{" "}
                  <strong>Treatment:</strong>{" "}
                  {appt.treatment?.name || appt.treatmentName || "General Consultation"}
                </p>

                {appt.notes && (
                  <p className="text-xs text-[#1F2624]/70 italic">
                    “{appt.notes}”
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {["confirmed", "completed", "cancelled"].map((nextStatus) => (
                  <button
                    key={nextStatus}
                    type="button"
                    disabled={
                      updatingId === appt._id || appt.status === nextStatus
                    }
                    onClick={() => handleStatusChange(appt._id, nextStatus)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors disabled:opacity-45 ${
                      nextStatus === "confirmed"
                        ? "bg-[#1F2624] text-[#FCFAF6] hover:bg-[#141918]"
                        : "border border-[#B99B72]/50 text-[#1F2624] hover:bg-[#DCEAE5]/65"
                    }`}
                  >
                    {nextStatus}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
