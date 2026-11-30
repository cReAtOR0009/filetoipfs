import { describe, expect, it, vi } from "vitest";
import { withRetry } from "../src/utils/retry";

describe("withRetry", () => {
  it("returns the first successful result", async () => {
    const operation = vi.fn().mockRejectedValueOnce(new Error("flaky")).mockResolvedValue("ok");

    await expect(withRetry(operation, { baseDelayMs: 1 })).resolves.toBe("ok");
    expect(operation).toHaveBeenCalledTimes(2);
  });

  it("gives up after the configured number of attempts", async () => {
    const operation = vi.fn().mockRejectedValue(new Error("down"));

    await expect(withRetry(operation, { attempts: 3, baseDelayMs: 1 })).rejects.toThrow("down");
    expect(operation).toHaveBeenCalledTimes(3);
  });

  it("stops early when the error is not retryable", async () => {
    const operation = vi.fn().mockRejectedValue(new Error("unauthorised"));

    await expect(
      withRetry(operation, { baseDelayMs: 1, shouldRetry: () => false }),
    ).rejects.toThrow("unauthorised");
    expect(operation).toHaveBeenCalledTimes(1);
  });
});
