"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { verifyPinAction } from "@/app/actions/finance-auth";

export function PinGate() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function submit() {
    if (pin.length !== 4) return;
    setError(null);
    startTransition(async () => {
      const res = await verifyPinAction(pin);
      setPin("");
      if (res.ok) router.refresh();
      else setError(res.error ?? "PIN incorrecto");
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-xs text-center">
        <div className="w-12 h-12 rounded-xl bg-surface2 border border-borderSoft flex items-center justify-center mx-auto mb-4">
          <Lock size={20} className="text-muted" />
        </div>
        <h1 className="text-[17px] font-bold mb-1">Finanzas</h1>
        <p className="text-[12.5px] text-muted mb-6">Ingresa tu PIN para continuar</p>
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className="input w-full text-center text-[24px] tracking-[0.6em] font-mono mb-3 pl-[0.6em]"
          placeholder="••••"
          autoFocus
        />
        {error && <p className="text-[12px] text-danger mb-3">{error}</p>}
        <button
          onClick={submit}
          disabled={pin.length !== 4 || pending}
          className="w-full py-2.5 rounded-md bg-ink text-bg text-[13px] font-semibold disabled:opacity-40"
        >
          {pending ? "Verificando…" : "Desbloquear"}
        </button>
      </div>
    </div>
  );
}
