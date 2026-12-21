"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSettings, updateSettings } from "@/services/settings.api";
import type { UpdateBusinessSettingsRequest } from "@/types/crm";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-brand-green";

export default function SettingsPage() {
  const [form, setForm] = useState<UpdateBusinessSettingsRequest>({
    businessName: "",
    tagline: "",
    phone: "",
    email: "",
    whatsapp: "",
    address: "",
    officeHours: "",
    aboutText: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    getSettings()
      .then((res) => {
        if (!active) return;
        setForm({
          businessName: res.businessName ?? "",
          tagline: res.tagline ?? "",
          phone: res.phone ?? "",
          email: res.email ?? "",
          whatsapp: res.whatsapp ?? "",
          address: res.address ?? "",
          officeHours: res.officeHours ?? "",
          aboutText: res.aboutText ?? "",
        });
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load settings."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateField<K extends keyof UpdateBusinessSettingsRequest>(
    key: K,
    value: string
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await updateSettings(form);
      setMessage("Business settings saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-primary sm:text-3xl">
          Business Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage the contact and business details displayed on your public website.
        </p>
      </div>

      {message && (
        <p className="rounded-lg border border-success/25 bg-success-soft p-3 text-sm text-success">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive-soft p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-name" className="mb-1.5 block text-sm font-medium">
              Business name *
            </label>
            <input
              id="set-name"
              type="text"
              required
              value={form.businessName}
              onChange={(e) => updateField("businessName", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="set-tagline" className="mb-1.5 block text-sm font-medium">
              Tagline
            </label>
            <input
              id="set-tagline"
              type="text"
              value={form.tagline ?? ""}
              onChange={(e) => updateField("tagline", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="set-phone" className="mb-1.5 block text-sm font-medium">
              Phone number
            </label>
            <input
              id="set-phone"
              type="tel"
              value={form.phone ?? ""}
              onChange={(e) => updateField("phone", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="set-whatsapp" className="mb-1.5 block text-sm font-medium">
              WhatsApp number
            </label>
            <input
              id="set-whatsapp"
              type="tel"
              value={form.whatsapp ?? ""}
              onChange={(e) => updateField("whatsapp", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="set-email" className="mb-1.5 block text-sm font-medium">
              Contact email
            </label>
            <input
              id="set-email"
              type="email"
              value={form.email ?? ""}
              onChange={(e) => updateField("email", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="set-hours" className="mb-1.5 block text-sm font-medium">
              Office hours
            </label>
            <input
              id="set-hours"
              type="text"
              value={form.officeHours ?? ""}
              onChange={(e) => updateField("officeHours", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="set-address" className="mb-1.5 block text-sm font-medium">
            Office address
          </label>
          <textarea
            id="set-address"
            rows={3}
            value={form.address ?? ""}
            onChange={(e) => updateField("address", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="set-about" className="mb-1.5 block text-sm font-medium">
            About summary
          </label>
          <textarea
            id="set-about"
            rows={4}
            value={form.aboutText ?? ""}
            onChange={(e) => updateField("aboutText", e.target.value)}
            className={inputClass}
          />
        </div>

        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </div>
  );
}
