import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GenerateFromDocs } from "@/components/admin/GenerateFromDocs";
import { repo, type GenerateJob } from "@/lib/repo";

const quiz = { id: "q1", title: "evnx in practice", slug: "evnx-in-practice" };
const job = (over: Partial<GenerateJob>): GenerateJob =>
  ({
    id: "fc-1",
    status: "done",
    url: "https://evnx.dev",
    kind: "tool",
    created_at: new Date().toISOString(),
    finished_at: null,
    progress: null,
    markdown: null,
    report: null,
    error: null,
    ...over,
  }) as GenerateJob;
const mount = () =>
  render(
    <GenerateFromDocs
      quiz={quiz}
      defaultUrl="https://docs.evnx.dev"
      productHosts={["evnx.dev"]}
      onImport={async () => undefined}
    />,
  );
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("Generate panel", () => {
  it("locks Start while a run for the quiz is still going", async () => {
    // An old running row (not resumed on open) still blocks a second run.
    const old = job({
      status: "running",
      created_at: new Date(Date.now() - 4 * 3600_000).toISOString(),
    });
    vi.spyOn(repo, "listGenerations").mockResolvedValue([old]);
    mount();
    fireEvent.click(screen.getByRole("button", { name: /Generate from docs/ }));
    await screen.findByText(/A run for this quiz is still going/);
    expect(screen.getByRole("button", { name: /Start for evnx in practice/ })).toBeDisabled();
  });

  it("shows why a run kept nothing, with no import button", async () => {
    const zero = job({
      report: {
        passed: 0,
        drafted: 485,
        failures_by_check: { excerpt: 485, literal: 71 },
        warnings: ["Only 1 page(s) found at https://evnx.dev. Try the docs address."],
        stopped: "the last round kept nothing, so no top-up was tried",
        timings: { total_s: 780 },
      },
      markdown: "<!-- 0 passed -->",
    });
    vi.spyOn(repo, "listGenerations").mockResolvedValue([zero]);
    mount();
    fireEvent.click(screen.getByRole("button", { name: /Generate from docs/ }));
    expect(await screen.findByText(/Rejected: quote not on the page 485/)).toBeInTheDocument();
    expect(screen.getByText(/took 13 min/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(await screen.findByText(/Nothing to import from this run/)).toBeInTheDocument();
    expect(screen.getByText(/Only 1 page\(s\) found/)).toBeInTheDocument();
    expect(screen.getByText(/Stopped early/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Import reviewed questions/ })).toBeNull();
  });

  it("stays quiet when one status check fails", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const running = job({ status: "running", progress: { elapsed_s: 5, steps: [] } as never });
    vi.spyOn(repo, "listGenerations").mockResolvedValue([running]);
    const get = vi
      .spyOn(repo, "getGeneration")
      .mockRejectedValueOnce(
        new Error("Could not reach Kenly. Check your connection and try again."),
      )
      .mockResolvedValue(running);
    mount();
    await waitFor(() => expect(get).toHaveBeenCalledTimes(1));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_100);
    });
    expect(get).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(/Could not reach Kenly/)).toBeNull();
    expect(screen.queryByText(/still trying/)).toBeNull();
  });
});
