"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        toast.success(data.message || "Subscribed!");
        setEmail("");
      } else {
        toast.error(data.error || "Please enter a valid email.");
      }
    } catch {
      toast.error("Unable to subscribe right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2">
      <Input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email address"
        className={
          dark
            ? "bg-[#292524] border-[#44403C] text-[#FAF8F5] placeholder:text-[#A8A29E]"
            : "bg-white"
        }
      />
      <Button
        type="submit"
        variant="primary"
        disabled={loading}
        className="shrink-0"
      >
        {loading ? "Joining..." : "Join List"}
      </Button>
    </form>
  );
}
