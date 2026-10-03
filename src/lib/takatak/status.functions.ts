import { createServerFn } from "@tanstack/react-start";
import type { TakatakPublicStatus } from "./types";

/** Public, secret-free integration status for the account menu. */
export const getTakatakStatus = createServerFn({ method: "GET" }).handler(async (): Promise<TakatakPublicStatus> => {
  const { getPublicStatus } = await import("./config.server");
  return getPublicStatus();
});
