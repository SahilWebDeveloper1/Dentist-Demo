import React, { useEffect, useState } from "react";
import { adminApi } from "../../api/adminApi";
import { useClinic } from "../../context/ClinicContext";
import ErrorBanner from "../../components/common/ErrorBanner";

export default function AdminSettings() {
  const { settings, refreshSettings } = useClinic();

  const [form, setForm] = useState({
    clinicName: "",
    tagline: "",
    phone: "",
    secondaryPhone: "",
    whatsapp: "",
    email: "",
    address: "",
    sterilizationBreak: "",
    holidayNotice: "",
    temporaryClosure: "",
    mapUrl: "",
    mapEmbedUrl: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setForm({
      clinicName: settings.clinicName || "",
      tagline: settings.tagline || "",
      phone: settings.phone || "",
      secondaryPhone: settings.secondaryPhone || "",
      whatsapp: settings.whatsapp || "",
      email: settings.email || "",
      address: settings.address || "",
      sterilizationBreak: settings.sterilizationBreak || "",
      holidayNotice: settings.holidayNotice || "",
      temporaryClosure: settings.temporaryClosure || "",
      mapUrl: settings.mapUrl || "",
      mapEmbedUrl: settings.mapEmbedUrl || "",
    });
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSaved(false);
      await adminApi.updateClinicSettings(form);
      await refreshSettings();
      setSaved(true);
    } catch (err) {
      setError(err?.message || "Failed to update clinic settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Clinic Settings
        </h1>
        <p className="text-sm text-[#1F2624]/75 mt-1">
          Changes here update the Header, Footer, Contact Us, and Booking pages
          across the site.
        </p>
      </div>

      <ErrorBanner message={error} />

      {saved && (
        <div
          role="status"
          className="rounded-2xl border border-[#B99B72]/40 bg-[#DCEAE5]/65 px-5 py-3 text-sm font-medium"
        >
          Clinic settings saved.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#B99B72]/30 bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ["clinicName", "Clinic Name"],
            ["tagline", "Tagline"],
            ["phone", "Primary Phone (+91...)"],
            ["secondaryPhone", "Secondary Phone"],
            ["whatsapp", "WhatsApp Number"],
            ["email", "Clinic Email"],
            ["sterilizationBreak", "Sterilization Break"],
            ["mapUrl", "Google Maps Link"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                {label}
              </label>
              <input
                type="text"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F2624]"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            Clinic Address
          </label>
          <textarea
            rows="2"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F2624]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            Google Maps Embed URL
          </label>
          <input
            type="url"
            value={form.mapEmbedUrl}
            onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
            className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F2624]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Holiday Notice
            </label>
            <input
              type="text"
              value={form.holidayNotice}
              onChange={(e) =>
                setForm({ ...form, holidayNotice: e.target.value })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F2624]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Temporary Closure Notice
            </label>
            <input
              type="text"
              value={form.temporaryClosure}
              onChange={(e) =>
                setForm({ ...form, temporaryClosure: e.target.value })
              }
              className="w-full rounded-xl border border-[#B99B72]/40 bg-[#FCFAF6] px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F2624]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#1F2624] px-6 py-3 text-sm font-semibold text-[#FCFAF6] hover:bg-[#141918] transition-colors disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Clinic Settings"}
        </button>
      </form>
    </div>
  );
}
