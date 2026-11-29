"use client";

import { useActionState } from "react";
import { initialReservationActionState } from "./action-state";
import { cancelAction, reserveAction, startGuestAction } from "./actions";

const options = {
  guest: { action: startGuestAction, label: "Entrar como invitado", pending: "Preparando sesión…", css: "primary" },
  reserve: { action: reserveAction, label: "Reservar un cupo", pending: "Reservando…", css: "primary" },
  cancel: { action: cancelAction, label: "Cancelar reserva", pending: "Cancelando…", css: "subtle" },
};

type ReservationFormProps =
  | { mode: "guest"; screeningId?: never }
  | { mode: "reserve" | "cancel"; screeningId: string };

export function ReservationForm({ mode, screeningId }: ReservationFormProps) {
  const { action, label, pending: pendingText, css } = options[mode];
  const [state, run, pending] = useActionState(action, initialReservationActionState);

  return (
    <form action={run} className="reservation-form">
      {screeningId && <input type="hidden" name="screeningId" value={screeningId} />}
      <button className={`button ${css}`} type="submit" disabled={pending}>
        {pending ? pendingText : label}
        {!pending && mode !== "cancel" && <span aria-hidden="true">↗</span>}
      </button>
      {state.message && (
        <p className={`action-message ${state.kind}`} role={state.kind === "error" ? "alert" : "status"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
