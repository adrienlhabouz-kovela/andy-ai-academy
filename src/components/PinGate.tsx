"use client";

import { useState } from "react";

import { hashPin, isValidPinFormat, verifyPin } from "@/lib/pin";
import { Button, Card, cx } from "@/components/ui";
import { useAppState } from "@/store/AppStateProvider";

/**
 * PIN gate for the parent space. On first use it asks the parent to *create* a
 * PIN; afterwards it verifies. See the scope note in src/lib/pin.ts.
 */
export function PinGate({ onUnlock }: { onUnlock: () => void }) {
  const { state, setParentPin } = useAppState();
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isFirstTime = state.parent.pinHash === null;
  const activeValue = isFirstTime && pin.length === 4 ? confirmPin : pin;
  const setActiveValue = isFirstTime && pin.length === 4 ? setConfirmPin : setPin;

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      if (isFirstTime) {
        if (!isValidPinFormat(pin) || !isValidPinFormat(confirmPin)) {
          setError("Le code doit contenir 4 chiffres.");
          return;
        }
        if (pin !== confirmPin) {
          setError("Les deux codes ne correspondent pas.");
          setPin("");
          setConfirmPin("");
          return;
        }
        setParentPin(await hashPin(pin));
        onUnlock();
        return;
      }

      if (await verifyPin(pin, state.parent.pinHash)) {
        onUnlock();
      } else {
        setError("Code incorrect.");
        setPin("");
      }
    } finally {
      setBusy(false);
    }
  }

  function press(digit: string) {
    if (activeValue.length >= 4) return;
    setActiveValue(activeValue + digit);
    setError(null);
  }

  const ready = isFirstTime
    ? pin.length === 4 && confirmPin.length === 4
    : pin.length === 4;

  return (
    <main className="flex min-h-[80vh] flex-col justify-center">
      <Card className="mx-auto w-full max-w-sm text-center">
        <p className="text-4xl" aria-hidden>
          🔐
        </p>
        <h1 className="mt-3 text-2xl font-bold">Espace parent</h1>
        <p className="mt-2 text-paper/65">
          {isFirstTime
            ? pin.length === 4
              ? "Confirme le code."
              : "Choisis un code à 4 chiffres."
            : "Entre ton code à 4 chiffres."}
        </p>

        <div className="mt-6 flex justify-center gap-3" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={cx(
                "h-4 w-4 rounded-full border-2",
                i < activeValue.length ? "border-accent bg-accent" : "border-white/25",
              )}
            />
          ))}
        </div>

        {error && (
          <p className="mt-4 text-red-300" role="alert">
            {error}
          </p>
        )}

        <div className="mx-auto mt-6 grid max-w-[16rem] grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => press(digit)}
              className="tap rounded-2xl bg-white/10 text-xl font-semibold hover:bg-white/15"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveValue("")}
            className="tap rounded-2xl bg-white/5 text-sm text-paper/60"
          >
            Effacer
          </button>
          <button
            type="button"
            onClick={() => press("0")}
            className="tap rounded-2xl bg-white/10 text-xl font-semibold hover:bg-white/15"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setActiveValue(activeValue.slice(0, -1))}
            aria-label="Supprimer le dernier chiffre"
            className="tap rounded-2xl bg-white/5 text-lg text-paper/60"
          >
            ⌫
          </button>
        </div>

        <div className="mt-6">
          <Button onClick={submit} disabled={!ready || busy} full>
            {isFirstTime ? "Créer le code" : "Ouvrir"}
          </Button>
        </div>

        <a
          href="/parcours"
          className="mt-5 inline-block text-sm text-paper/45 underline underline-offset-4"
        >
          Retour au parcours d&apos;Andy
        </a>
      </Card>
    </main>
  );
}
