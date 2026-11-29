"use server";

import { revalidatePath } from "next/cache";
import type { CancelResult, ReserveResult } from "@/domain/cinema";
import { ensureGuest, getGuestHash } from "@/features/sesion/guest";
import { getCinema } from "@/infrastructure/cinema";
import type { ReservationActionState } from "./action-state";

const reservationMessages: Record<ReserveResult, ReservationActionState> = {
  reserved: { kind: "success", message: "Cupo reservado." },
  already_reserved: { kind: "success", message: "Ya tienes un cupo reservado para esta función." },
  sold_out: { kind: "error", message: "Esta función se quedó sin cupos." },
  started: { kind: "error", message: "Esta función ya empezó." },
  not_found: { kind: "error", message: "La función ya no está disponible." },
  invalid: { kind: "error", message: "No se pudo identificar la función." },
};

const cancellationMessages: Record<CancelResult, ReservationActionState> = {
  cancelled: { kind: "success", message: "Reserva cancelada." },
  not_reserved: { kind: "success", message: "No tienes una reserva activa para esta función." },
  not_found: { kind: "error", message: "La función ya no está disponible." },
  invalid: { kind: "error", message: "No se pudo identificar la función." },
};

function refreshReservationViews() {
  revalidatePath("/");
  revalidatePath("/funciones/[slug]", "page");
  revalidatePath("/mis-reservas");
}

export async function startGuestAction(): Promise<ReservationActionState> {
  await ensureGuest();
  refreshReservationViews();
  return { kind: "success", message: "Tu sesión de invitado está lista." };
}

async function mutateReservation(
  mode: "reserve" | "cancel",
  formData: FormData,
): Promise<ReservationActionState> {
  const guestHash = await getGuestHash();
  if (!guestHash) return { kind: "error", message: "Entra como invitado para continuar." };

  const screeningId = formData.get("screeningId");
  if (typeof screeningId !== "string") {
    return { kind: "error", message: "No se pudo identificar la función." };
  }

  try {
    const cinema = getCinema();
    const state = mode === "reserve"
      ? reservationMessages[await cinema.reserve(screeningId, guestHash)]
      : cancellationMessages[await cinema.cancel(screeningId, guestHash)];
    if (state.kind === "success") refreshReservationViews();
    return state;
  } catch {
    console.error("Cine de Barrio could not update the reservation.");
    return { kind: "error", message: "No se pudo actualizar la reserva. Inténtalo de nuevo." };
  }
}

export async function reserveAction(_: ReservationActionState, formData: FormData) {
  return mutateReservation("reserve", formData);
}

export async function cancelAction(_: ReservationActionState, formData: FormData) {
  return mutateReservation("cancel", formData);
}
