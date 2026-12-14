import { expect, test } from "@playwright/test";

const tripName = "Выходные в Петербурге";

async function createTrip(page) {
  const response = await page.goto("./");
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Куда едем?" })).toBeVisible();
  await page.getByLabel("Название поездки").fill(tripName);
  await page.getByLabel("Куда", { exact: true }).fill("Санкт-Петербург");
  await page.getByRole("button", { name: "Создать поездку" }).click();
  await expect(page.getByRole("heading", { name: tripName })).toBeVisible();
}

async function addItem(page, name, category) {
  await page.getByLabel("Название вещи").fill(name);
  await page.getByLabel("Категория вещи").selectOption({ label: category });
  await page.getByRole("button", { name: "Добавить" }).click();
}

test("создаёт поездку, сохраняет вещи и отметки, показывает завершение @smoke", async ({ page }) => {
  await createTrip(page);
  const progress = page.getByRole("progressbar", { name: "Прогресс сборов" });
  await expect(progress).toHaveAttribute("aria-valuenow", "0");

  await addItem(page, "Паспорт", "Документы");
  await addItem(page, "Зарядка", "Техника");
  await addItem(page, "Тёплый свитер", "Одежда");
  await page.getByRole("checkbox", { name: "Отметить собранным: Паспорт" }).click();
  await expect(progress).toHaveAttribute("aria-valuenow", "33");

  await page.reload();
  await expect(page.getByRole("heading", { name: tripName })).toBeVisible();
  const packed = page.getByRole("region", { name: "Уже в чемодане" });
  await expect(packed.getByRole("checkbox", { name: "Вернуть в несобранное: Паспорт" })).toBeChecked();
  await expect(packed.getByText("Документы", { exact: true })).toBeVisible();
  await expect(progress).toHaveAttribute("aria-valuenow", "33");

  await page.getByRole("checkbox", { name: "Отметить собранным: Зарядка" }).click();
  await page.getByRole("checkbox", { name: "Отметить собранным: Тёплый свитер" }).click();
  await expect(progress).toHaveAttribute("aria-valuenow", "100");
  await expect(page.getByText("Всё собрано. Можно в путь!")).toBeVisible();
});

test("отклоняет дубликат и восстанавливает удалённую вещь с отметкой", async ({ page }) => {
  await createTrip(page);
  await addItem(page, "Паспорт", "Документы");
  await addItem(page, "ПАСПОРТ", "Другое");
  await expect(page.getByRole("alert")).toHaveText("Такая вещь уже есть в списке.");
  await expect(page.getByRole("checkbox")).toHaveCount(1);

  await page.getByRole("checkbox", { name: "Отметить собранным: Паспорт" }).click();
  await page.getByRole("button", { name: "Удалить: Паспорт" }).click();
  await expect(page.getByRole("heading", { name: "Чемодан пока пуст" })).toBeVisible();
  await page.getByRole("button", { name: "Отменить" }).click();
  await page.reload();

  const packed = page.getByRole("region", { name: "Уже в чемодане" });
  await expect(packed.getByRole("checkbox", { name: "Вернуть в несобранное: Паспорт" })).toBeChecked();
  await expect(packed.getByText("Документы", { exact: true })).toBeVisible();
});

test("повторное добавление вещи закрывает отмену её прежнего удаления", async ({ page }) => {
  await createTrip(page);
  await addItem(page, "Паспорт", "Документы");
  await page.getByRole("checkbox", { name: "Отметить собранным: Паспорт" }).click();
  await page.getByRole("button", { name: "Удалить: Паспорт" }).click();
  const undo = page.getByRole("button", { name: "Отменить", exact: true });

  await addItem(page, "Зарядка", "Техника");
  await expect(undo).toBeVisible();
  await addItem(page, "  ПАСПОРТ  ", "Другое");
  await expect(undo).toBeHidden();

  await page.getByRole("button", { name: "Удалить: ПАСПОРТ" }).click();
  await undo.click();
  const remaining = page.getByRole("region", { name: "Нужно собрать" });
  const passport = remaining.getByRole("listitem").filter({ hasText: "ПАСПОРТ" });
  await expect(passport.getByText("Другое", { exact: true })).toBeVisible();
  await expect(passport.getByRole("checkbox")).not.toBeChecked();
});

test("выход из учебного профиля сохраняет поездку, в новом контексте список пуст", async ({ page, browser }) => {
  await createTrip(page);
  await addItem(page, "Зарядка", "Техника");
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Имя", { exact: true }).fill("Тестовый путешественник");
  await dialog.getByRole("button", { name: "Войти", exact: true }).click();
  await page.reload();
  await expect(page.getByText("Тестовый путешественник", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Выйти", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Войти", exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Отметить собранным: Зарядка" })).toBeVisible();

  const anotherBrowserContext = await browser.newContext();
  try {
    const anotherPage = await anotherBrowserContext.newPage();
    await anotherPage.goto(page.url());
    await expect(anotherPage.getByRole("heading", { name: "Куда едем?" })).toBeVisible();
  } finally {
    await anotherBrowserContext.close();
  }
});
