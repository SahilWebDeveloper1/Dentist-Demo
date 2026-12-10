import React, { useMemo, useState } from "react";
import { adminApi } from "../../api/adminApi";
import { useApiQuery } from "../../hooks/useApiQuery";
import LoadingState from "../../components/common/LoadingState";
import ErrorBanner from "../../components/common/ErrorBanner";

export default function AdminMessages() {
  const [busyId, setBusyId] = useState("");
  const [actionError, setActionError] = useState("");

  const { data, loading, error, refetch } = useApiQuery(
    () => adminApi.getContactMessages(),
    []
  );

  const messages = useMemo(() => {
    return Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.messages)
      ? data.messages
      : Array.isArray(data)
      ? data
      : [];
  }, [data]);

  const handleStatus = async (id, status) => {
    try {
      setBusyId(id);
      setActionError("");
      await adminApi.updateContactMessageStatus(id, { status });
      await refetch();
    } catch (err) {
      setActionError(err?.message || "Unable to update message status.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Contact Messages
        </h1>
        <p className="text-sm text-[#1F2624]/75 mt-1">
          Patient inquiries submitted via the Contact Us page.
        </p>
      </div>

      <ErrorBanner message={error || actionError} onRetry={error ? refetch : undefined} />

      {loading ? (
        <LoadingState message="Loading messages..." />
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-[#B99B72]/30 bg-white p-8 text-center text-sm text-[#1F2624]/75">
          No contact messages yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <article
              key={msg._id}
              className="rounded-2xl border border-[#B99B72]/30 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold">{msg.subject}</h2>
                    <span className="rounded-full bg-[#DCEAE5]/65 px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                      {msg.status || "new"}
                    </span>
                  </div>
                  <p className="text-xs text-[#1F2624]/75 mt-0.5">
                    From <strong>{msg.name}</strong>{" "}
                    {msg.phone ? `· ${msg.phone}` : ""}{" "}
                    {msg.email ? `· ${msg.email}` : ""}
                  </p>
                </div>

                <div className="flex gap-2">
                  {["read", "replied", "archived"].map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={busyId === msg._id || msg.status === status}
                      onClick={() => handleStatus(msg._id, status)}
                      className="rounded-full border border-[#B99B72]/50 px-3 py-1 text-xs font-semibold capitalize hover:bg-[#DCEAE5]/65 disabled:opacity-45"
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#1F2624]/85">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
