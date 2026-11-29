import { describe, expect, it, vi } from "vitest";
import { createCinemaUseCases } from "../../src/application/cinema";
import type { CinemaRepository } from "../../src/application/ports";

const screeningId = "26f541fc-9db5-4de3-b679-960420dca18c";
const guestHash = "e".repeat(64);

function setup() {
  const repository = {
    listScreenings: vi.fn<CinemaRepository["listScreenings"]>().mockResolvedValue([]),
    findScreening: vi.fn<CinemaRepository["findScreening"]>().mockResolvedValue(null),
    listReservations: vi.fn<CinemaRepository["listReservations"]>().mockResolvedValue([]),
    reserve: vi.fn<CinemaRepository["reserve"]>().mockResolvedValue("reserved"),
    cancel: vi.fn<CinemaRepository["cancel"]>().mockResolvedValue("cancelled"),
  } satisfies CinemaRepository;
  return { repository, cinema: createCinemaUseCases(repository) };
}

describe("casos de uso de cine", () => {
  it("CB-01 delega los filtros válidos al repositorio", async () => {
    const { repository, cinema } = setup();
    await cinema.listScreenings({ date: "2028-02-29", genre: "Drama" });
    expect(repository.listScreenings).toHaveBeenCalledExactlyOnceWith({
      date: "2028-02-29",
      genre: "Drama",
    });
  });

  it("CB-05 descarta una fecha irregular", async () => {
    const { repository, cinema } = setup();
    await cinema.listScreenings({ date: "2027-02-29", genre: "Drama" });
    expect(repository.listScreenings).toHaveBeenCalledExactlyOnceWith({ genre: "Drama" });
  });

  it("CB-05 evita enviar el año cero a PostgreSQL", async () => {
    const { repository, cinema } = setup();
    await cinema.listScreenings({ date: "0000-01-01" });
    expect(repository.listScreenings).toHaveBeenCalledExactlyOnceWith({});
  });
  it("CB-05 evita consultar slugs inválidos", async () => {
    const { repository, cinema } = setup();
    await expect(cinema.findScreening("ficha / distinta")).resolves.toBeNull();
    expect(repository.findScreening).not.toHaveBeenCalled();
  });

  it("CB-03 evita consultar reservas con una huella inválida", async () => {
    const { repository, cinema } = setup();
    await expect(cinema.listReservations("inválida")).resolves.toEqual([]);
    expect(repository.listReservations).not.toHaveBeenCalled();
    await cinema.listReservations(guestHash);
    expect(repository.listReservations).toHaveBeenCalledExactlyOnceWith(guestHash);
  });

  it("CB-05 rechaza mutaciones inválidas sin llamar al repositorio", async () => {
    const { repository, cinema } = setup();
    await expect(cinema.reserve("inválida", guestHash)).resolves.toBe("invalid");
    await expect(cinema.cancel(screeningId, "inválida")).resolves.toBe("invalid");
    expect(repository.reserve).not.toHaveBeenCalled();
    expect(repository.cancel).not.toHaveBeenCalled();
  });

  it("CB-02 transmite al cliente el resultado de reservar y cancelar", async () => {
    const { repository, cinema } = setup();
    await expect(cinema.reserve(screeningId, guestHash)).resolves.toBe("reserved");
    await expect(cinema.cancel(screeningId, guestHash)).resolves.toBe("cancelled");
    expect(repository.reserve).toHaveBeenCalledExactlyOnceWith(screeningId, guestHash);
    expect(repository.cancel).toHaveBeenCalledExactlyOnceWith(screeningId, guestHash);
  });
});
