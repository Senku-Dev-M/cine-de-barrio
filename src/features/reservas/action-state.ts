export interface ReservationActionState {
  message: string;
  kind: "success" | "error";
}

export const initialReservationActionState: ReservationActionState = { message: "", kind: "success" };
