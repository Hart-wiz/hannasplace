"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { NIGERIAN_STATES } from "@/lib/constants";

export function WholesaleForm() {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("Lagos");
  const [fabricInterest, setFabricInterest] = useState("");
  const [estimatedYards, setEstimatedYards] = useState("60");
  const [eventDate, setEventDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/wholesale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          businessName,
          email,
          phone,
          state,
          fabricInterest,
          estimatedYards: Number(estimatedYards),
          eventDate,
          notes,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        toast.error(data.error || "Please check your inquiry details.");
        return;
      }
      toast.success(data.message || "Wholesale inquiry submitted!");
      setFullName("");
      setBusinessName("");
      setEmail("");
      setPhone("");
      setFabricInterest("");
      setNotes("");
    } catch {
      toast.error("Network error sending inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-[#E7E0D6] bg-white p-6 sm:p-8 space-y-5 shadow-sm"
    >
      <h2 className="font-serif text-2xl font-bold text-[#1C1917]">
        Request a Bulk / Aso-Ebi Quote
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="w-name">Full Name</Label>
          <Input
            id="w-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="w-biz">Atelier / Event / Business Name</Label>
          <Input
            id="w-biz"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Optional"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="w-email">Email Address</Label>
          <Input
            id="w-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="w-phone">Phone / WhatsApp</Label>
          <Input
            id="w-phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0803 000 0000"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="w-state">Delivery State</Label>
          <select
            id="w-state"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="flex h-10 w-full rounded-md border border-[#DFD6C9] bg-white px-3 text-sm"
          >
            {NIGERIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="w-yards">Estimated Total Yards (min 12)</Label>
          <Input
            id="w-yards"
            type="number"
            min={12}
            required
            value={estimatedYards}
            onChange={(e) => setEstimatedYards(e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="w-fabrics">Fabrics &amp; Colour Palette Needed</Label>
          <Input
            id="w-fabrics"
            required
            value={fabricInterest}
            onChange={(e) => setFabricInterest(e.target.value)}
            placeholder="e.g. 20 pieces Burnished Gold Aso-Oke + Emerald Swiss Voile"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="w-date">Target Event / Delivery Date (Optional)</Label>
          <Input
            id="w-date"
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="w-notes">Additional Notes</Label>
          <Textarea
            id="w-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tell us if you need custom loom weaving, sample swatches, or individual guest packaging..."
          />
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={submitting}
      >
        {submitting ? "Submitting Request..." : "Request Wholesale Pricing"}
      </Button>
    </form>
  );
}
