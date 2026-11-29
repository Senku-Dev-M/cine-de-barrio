import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  createMovie,
  createScreening,
  daysFromNow,
  localDay,
  openTestDatabase,
  removeMovies,
} from "../fixtures/postgres";

const title = "El faro de prueba";
const secondTitle = "Sombras de prueba";
const movieIds: string[] = [];
let admin: ReturnType<typeof openTestDatabase>;
let screening: Awaited<ReturnType<typeof createScreening>>;
let otherScreening: Awaited<ReturnType<typeof createScreening>>;
let pastScreening: Awaited<ReturnType<typeof createScreening>>;
let fullScreening: Awaited<ReturnType<typeof createScreening>>;

test.beforeAll(async () => {
  admin = openTestDatabase("DATABASE_ADMIN_URL");
  const movie = await createMovie(admin, "noche-de-prueba", title, "Drama");
  movieIds.push(movie);
  const other = await createMovie(admin, "sombras-de-prueba", secondTitle, "Suspenso");
  movieIds.push(other);
  screening = await createScreening(admin, movie, { capacity: 2, startsAt: daysFromNow(2) });
  otherScreening = await createScreening(admin, other, { capacity: 2, startsAt: daysFromNow(3) });
  pastScreening = await createScreening(admin, movie, { capacity: 2, startsAt: daysFromNow(-1) });
  fullScreening = await createScreening(admin, other, { capacity: 1, startsAt: daysFromNow(3) });

  await admin.query(
    "INSERT INTO cine.reservations (screening_id, guest_hash) VALUES ($1, $2)",
    [fullScreening.id, "9".repeat(64)],
  );
});

test.afterAll(async () => {
  if (!admin) return;
  try {
    await removeMovies(admin, movieIds);
  } finally {
    await admin.end();
  }
});

test("CB-01 cartelera pública, filtros, ficha y búsqueda vacía", async ({ page, context }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator(`a[href="${screening.path}"]`).first()).toBeVisible();
  await expect(page.locator(`a[href="${otherScreening.path}"]`).first()).toBeVisible();
  expect((await context.cookies()).filter(({ httpOnly }) => httpOnly)).toHaveLength(0);

  const date = localDay(screening.startsAt);
  await page.getByLabel("Fecha", { exact: true }).selectOption(date);
  await page.getByLabel("Género", { exact: true }).selectOption("Drama");
  await page.getByRole("button", { name: "Filtrar" }).click();
  await expect(page).toHaveURL(`/?fecha=${date}&genero=Drama#cartelera`);
  await expect(page.locator(`a[href="${screening.path}"]`).first()).toBeVisible();
  await expect(page.locator(`a[href="${otherScreening.path}"]`)).toHaveCount(0);
  await page.locator(`a[href="${screening.path}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(`${screening.path}$`));
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  await page.goto("/?fecha=2099-12-31");
  await expect(page.locator(`a[href="${screening.path}"]`)).toHaveCount(0);
  await expect(page.getByText(/no hay funciones|sin funciones/i).first()).toBeVisible();
});

test("CB-02/CB-03 reserva persistente, sesión aislada y cancelación", async ({ page, browser, context }) => {
  const second = await browser.newContext();
  try {
    const response = await page.goto(screening.path);
    expect(response?.status()).toBe(200);
    await joinAsGuest(page);
    const guestCookies = (await context.cookies()).filter(({ httpOnly }) => httpOnly);
    expect(guestCookies).toHaveLength(1);
    expect(guestCookies[0].value.length).toBeGreaterThanOrEqual(32);
    expect(guestCookies[0].secure).toBe(true);

    await activateWithKeyboard(page, page.getByRole("button", { name: "Reservar un cupo" }));
    await expect(page.getByText(/reservado|reserva confirmada|ya tienes una reserva/i).first()).toBeVisible();
    await expect(page.getByText("1 cupo disponible", { exact: true })).toBeVisible();
    await page.goto("/mis-reservas");
    await expect(page.getByRole("heading", { name: "Mis reservas" })).toBeVisible();
    await expect(page.getByText(title, { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText(title, { exact: true })).toBeVisible();

    const otherPage = await second.newPage();
    await otherPage.goto(screening.path);
    await joinAsGuest(otherPage);
    const otherCookies = (await second.cookies()).filter(({ httpOnly }) => httpOnly);
    expect(otherCookies).toHaveLength(1);
    expect(otherCookies[0].value).not.toBe(guestCookies[0].value);
    await otherPage.goto("/mis-reservas");
    await expect(otherPage.getByText(title, { exact: true })).toHaveCount(0);
    await expect(otherPage.getByRole("button", { name: "Cancelar reserva" })).toHaveCount(0);

    await activateWithKeyboard(page, page.getByRole("button", { name: "Cancelar reserva" }));
    await expect(page.getByText(title, { exact: true })).toHaveCount(0);
    const bookings = await admin.query("SELECT id FROM cine.reservations WHERE screening_id = $1", [screening.id]);
    expect(bookings.rows).toHaveLength(0);
    await page.goto(screening.path);
    await expect(page.getByRole("button", { name: "Reservar un cupo" })).toBeVisible();
    await expect(page.getByText("2 cupos disponibles", { exact: true })).toBeVisible();
  } finally {
    await second.close();
  }
});

test("CB-05 función vencida, agotada e inexistente", async ({ page }) => {
  await page.goto(pastScreening.path);
  await expect(page.getByText(/empezó|comenzó|ya pasó|finalizada|ya se realizó/i).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Reservar un cupo" })).toHaveCount(0);

  await page.goto(fullScreening.path);
  await expect(page.getByText(/agotad|sin cupos/i).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Reservar un cupo" })).toHaveCount(0);

  const missing = await page.goto("/funciones/una-funcion-que-no-existe");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("link", { name: /cartelera/i }).first()).toBeVisible();
});

for (const width of [390, 1440]) {
  test(`CB-06 foco, imágenes y criterios Axe en ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const reservationsLink = page.getByRole("link", { name: "Mis reservas" }).first();
    await expect(reservationsLink).toBeVisible();

    await activateWithKeyboard(page, reservationsLink);
    await expect(page).toHaveURL(/\/mis-reservas$/);

    const violations: { path: string; id: string; targets: (string | string[])[][] }[] = [];
    for (const path of ["/", screening.path, "/mis-reservas"]) {
      await page.goto(path);
      const viewport = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
      }));
      expect(viewport.content).toBeLessThanOrEqual(viewport.viewport);
      await expect(page.locator("img:not([alt])")).toHaveCount(0);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      violations.push(...results.violations.map(({ id, nodes }) => ({
        path, id, targets: nodes.map(({ target }) => target),
      })));
    }
    expect(violations).toEqual([]);
  });
}

async function joinAsGuest(page: Page) {
  await activateWithKeyboard(page, page.getByRole("button", { name: "Entrar como invitado" }));
  await expect(page.getByRole("button", { name: "Reservar un cupo" })).toBeVisible();
}
async function activateWithKeyboard(page: Page, target: Locator) {
  for (let attempts = 0; attempts < 12; attempts += 1) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((element) => element === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
  expect(await target.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
  await page.keyboard.press("Enter");
}
