import fs from "node:fs";
import path from "node:path";
import puppeteer, { type Browser, type Page } from "puppeteer";

type ViewportPreset = {
  name: string;
  width: number;
  height: number;
  isMobile?: boolean;
};

type ScreenshotRoute = {
  name: string;
  path: string;
  requiresAuth?: boolean;
};

type StorageSnapshot = Record<string, string>;

const APP_BASE_URL = process.env.APP_BASE_URL ?? "http://localhost:5173";
const SCREENSHOT_DIR = path.resolve(process.cwd(), "screenshots");
const LOGIN_EMAIL = process.env.LOGIN_EMAIL ?? "test@example.com";
const LOGIN_PASSWORD = process.env.LOGIN_PASSWORD ?? "password123";

const viewports: ViewportPreset[] = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "tablet", width: 768, height: 1024, isMobile: true },
  { name: "mobile", width: 390, height: 844, isMobile: true },
];

const routes: ScreenshotRoute[] = [
  { name: "home", path: "/" },
  { name: "login", path: "/login" },
  { name: "register", path: "/register" },
  { name: "products", path: "/products" },
  { name: "electronics-category", path: "/categories/Electronics" },
  { name: "product-details", path: "/products/prod-001" },
  { name: "profile", path: "/profile", requiresAuth: true },
  { name: "cart", path: "/cart", requiresAuth: true },
  { name: "checkout", path: "/checkout", requiresAuth: true },
  { name: "orders", path: "/orders", requiresAuth: true },
  { name: "not-found", path: "/unknown-route" },
];

const ensureScreenshotDirectory = (): void => {
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }
};

const waitForPageReady = async (page: Page): Promise<void> => {
  try {
    await page.waitForNetworkIdle({
      idleTime: 700,
      timeout: 15000,
    });
  } catch {
    console.warn("Network idle timeout reached, moving forward with asset evaluation.");
  }

  await page.evaluate(async () => {
    const images = Array.from(document.images);
    await Promise.all(
      images.map((image) => {
        if (image.complete) return Promise.resolve();
        return new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, 5000);
          image.onload = () => {
            clearTimeout(timer);
            resolve();
          };
          image.onerror = () => {
            clearTimeout(timer);
            resolve();
          };
        });
      })
    );
  });
};

const gotoPage = async (page: Page, routePath: string): Promise<void> => {
  const url = `${APP_BASE_URL}${routePath}`;
  await page.goto(url, {
    waitUntil: "networkidle0",
    timeout: 30000,
  });
  await waitForPageReady(page);
};

const performGlobalLogin = async (page: Page): Promise<StorageSnapshot> => {
  console.log("Performing global authentication initialization step...");
  await gotoPage(page, "/login");

  const emailInput = await page.$('input[name="email"]');
  const passwordInput = await page.$('input[name="password"]');

  if (!emailInput || !passwordInput) {
    throw new Error("Global authentication initialization failed: Login fields missing.");
  }

  await page.click('input[name="email"]', { count: 3 });
  await page.type('input[name="email"]', LOGIN_EMAIL, { delay: 10 });

  await page.click('input[name="password"]', { count: 3 });
  await page.type('input[name="password"]', LOGIN_PASSWORD, { delay: 10 });

  await page.click('button[type="submit"]');
  await page.waitForFunction(() => window.location.pathname !== "/login", {
    timeout: 15000,
  });

  await waitForPageReady(page);

  return await page.evaluate(() => {
    const data: Record<string, string> = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key) {
        data[key] = window.localStorage.getItem(key) ?? "";
      }
    }
    return data;
  });
};

const addSampleProductToCart = async (page: Page): Promise<void> => {
  await gotoPage(page, "/products/prod-001");

  const buttonHandles = await page.$$("button:not([disabled])");
  let clicked = false;

  for (const buttonHandle of buttonHandles) {
    const buttonText = await page.evaluate(
      (button) => button.textContent?.trim().toLowerCase() ?? "",
      buttonHandle
    );

    if (
      buttonText.includes("add to bag") ||
      buttonText.includes("add to cart")
    ) {
      await buttonHandle.click();
      await new Promise((resolve) => setTimeout(resolve, 500));
      clicked = true;
      break;
    }
  }

  if (!clicked) {
    throw new Error("Target 'Add to Bag' / 'Add to Cart' action button not resolved.");
  }
};

const captureRouteScreenshot = async (
  browser: Browser,
  route: ScreenshotRoute,
  viewport: ViewportPreset,
  authStorage: StorageSnapshot
): Promise<void> => {
  const page = await browser.newPage();

  try {
    await page.setViewport({
      width: viewport.width,
      height: viewport.height,
      isMobile: viewport.isMobile ?? false,
    });

    if (route.requiresAuth) {
      if (Object.keys(authStorage).length === 0) {
        throw new Error("Route requires authentication but no localStorage session is available.");
      }

      // Only populate keys that are missing so later actions (e.g., adding to cart) aren't overwritten
      await page.evaluateOnNewDocument((entries: Record<string, string>) => {
        for (const [key, value] of Object.entries(entries)) {
          if (window.localStorage.getItem(key) === null) {
            window.localStorage.setItem(key, value);
          }
        }
      }, authStorage);

      if (route.path === "/checkout") {
        await addSampleProductToCart(page);
      }
    }

    await gotoPage(page, route.path);

    const screenshotPath = path.join(
      SCREENSHOT_DIR,
      `${route.name}-${viewport.name}.png`
    );

    await page.screenshot({
      path: screenshotPath,
      fullPage: true,
    });

    console.log(`Captured: ${screenshotPath}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown screenshot error";
    console.error(`Failed: ${route.name}-${viewport.name}. Reason: ${message}`);
  } finally {
    await page.close();
  }
};

const captureScreenshots = async (): Promise<void> => {
  ensureScreenshotDirectory();

  const browser = await puppeteer.launch({
    channel: "chrome",
    headless: true,
    timeout: 60000,
    protocolTimeout: 120000,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
    ],
  });

  let sharedAuthStorage: StorageSnapshot = {};

  try {
    const authSetupPage = await browser.newPage();
    try {
      sharedAuthStorage = await performGlobalLogin(authSetupPage);
      console.log(
        `Successfully cached ${Object.keys(sharedAuthStorage).length} localStorage session keys.`
      );
    } catch (authError) {
      console.error("Critical Failure: Global authentication block failed. Aborting script run.");
      throw authError;
    } finally {
      await authSetupPage.close();
    }

    for (const viewport of viewports) {
      for (const route of routes) {
        await captureRouteScreenshot(browser, route, viewport, sharedAuthStorage);
      }
    }
  } catch (globalError) {
    console.error("Batch processing execution broke early:", globalError);
  } finally {
    await browser.close();
  }
};

void captureScreenshots();