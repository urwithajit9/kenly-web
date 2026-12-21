import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    workspace: {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Acme",
      slug: "acme",
      role: "owner",
    },
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: (p: { children: unknown }) => p.children,
  useNavigate: () => () => undefined,
}));

import { SetupWizard } from "@/components/admin/SetupWizard";

describe("Setup: product step", () => {
  it("keeps an existing quiz's address", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <SetupWizard />
      </QueryClientProvider>,
    );
    const title = (await screen.findByLabelText("Quiz title")) as HTMLInputElement;
    await waitFor(() => expect(title.value).toBe("Env Mastery"));
    const slug = screen.getByLabelText(/^Quiz address/) as HTMLInputElement;
    await waitFor(() => expect(slug.value).toBe("env-mastery"));
  });
});

import { repo } from "@/lib/repo";

describe("Setup: live-like timing", () => {
  it("keeps the address when the quiz arrives after the product, and on refetch", async () => {
    const base = await repo.getQuiz("x");
    let n = 0;
    vi.spyOn(repo, "getQuiz").mockImplementation(async () => {
      n++;
      await new Promise((r) => setTimeout(r, 60));
      return { ...base!, title: "evnx in practice", slug: "evnx-in-practice" };
    });
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <SetupWizard />
      </QueryClientProvider>,
    );
    const slug = (await screen.findByLabelText(/^Quiz address/)) as HTMLInputElement;
    await waitFor(() => expect(slug.value).toBe("evnx-in-practice"));
    await qc.invalidateQueries();
    await new Promise((r) => setTimeout(r, 150));
    expect(n).toBeGreaterThan(1);
    expect(slug.value).toBe("evnx-in-practice");
  });
});

import { fireEvent } from "@testing-library/react";

describe("Setup: empty quiz address", () => {
  it("is filled from the title, also after it's cleared by hand", async () => {
    const base = await repo.getQuiz("x");
    vi.spyOn(repo, "getQuiz").mockResolvedValue({ ...base!, title: "evnx in practice", slug: "" });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SetupWizard />
      </QueryClientProvider>,
    );
    const slug = (await screen.findByLabelText(/^Quiz address/)) as HTMLInputElement;
    await waitFor(() => expect(slug.value).toBe("evnx-in-practice"));
    fireEvent.input(slug, { target: { value: "" } });
    fireEvent.blur(slug);
    await waitFor(() => expect(slug.value).toBe("evnx-in-practice"));
  });
});

describe("Setup: the address follows the title", () => {
  it("follows while it is the old title's address, also after typing it by hand", async () => {
    const base = await repo.getQuiz("x");
    vi.spyOn(repo, "getQuiz").mockResolvedValue({
      ...base!,
      title: "evnx in practice",
      slug: "evnx-in-practice",
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SetupWizard />
      </QueryClientProvider>,
    );
    const title = (await screen.findByLabelText("Quiz title")) as HTMLInputElement;
    const slug = screen.getByLabelText(/^Quiz address/) as HTMLInputElement;
    await waitFor(() => expect(slug.value).toBe("evnx-in-practice"));
    // Typing the same address by hand (the old workaround) doesn't stop it following.
    fireEvent.input(slug, { target: { value: "evnx-in-practice" } });
    fireEvent.input(title, { target: { value: "evnx in real life" } });
    fireEvent.blur(title);
    await waitFor(() => expect(slug.value).toBe("evnx-in-real-life"));
    // An address of your own stays.
    fireEvent.input(slug, { target: { value: "my-quiz" } });
    fireEvent.input(title, { target: { value: "evnx basics" } });
    await new Promise((r) => setTimeout(r, 30));
    expect(slug.value).toBe("my-quiz");
    // Cleared: the title's address comes back when you leave either field.
    fireEvent.input(slug, { target: { value: "" } });
    fireEvent.blur(slug);
    await waitFor(() => expect(slug.value).toBe("evnx-basics"));
  });

  it("fills a new quiz's address as you type the title", async () => {
    vi.spyOn(repo, "getQuiz").mockResolvedValue(null);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SetupWizard />
      </QueryClientProvider>,
    );
    const title = (await screen.findByLabelText("Quiz title")) as HTMLInputElement;
    const slug = screen.getByLabelText(/^Quiz address/) as HTMLInputElement;
    await new Promise((r) => setTimeout(r, 30));
    fireEvent.input(title, { target: { value: "Docker Basics" } });
    fireEvent.blur(title);
    await waitFor(() => expect(slug.value).toBe("docker-basics"));
  });
});

describe("Setup: reloads keep unsaved edits", () => {
  it("doesn't wipe a typed title when the product reloads (Check again)", async () => {
    const base = await repo.getQuiz("x");
    vi.spyOn(repo, "getQuiz").mockResolvedValue({
      ...base!,
      title: "evnx in practice",
      slug: "evnx-in-practice",
    });
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <SetupWizard />
      </QueryClientProvider>,
    );
    const title = (await screen.findByLabelText("Quiz title")) as HTMLInputElement;
    const slug = screen.getByLabelText(/^Quiz address/) as HTMLInputElement;
    await waitFor(() => expect(title.value).toBe("evnx in practice"));
    // Check again: the product comes back with new proof details.
    const saved = await repo.getProduct("x");
    vi.spyOn(repo, "getProduct").mockResolvedValue({
      ...saved!,
      domain_verified_at: new Date().toISOString(),
    });
    fireEvent.input(title, { target: { value: "evnx in real life" } });
    await waitFor(() => expect(slug.value).toBe("evnx-in-real-life"));
    await qc.invalidateQueries({ queryKey: ["product"] });
    await new Promise((r) => setTimeout(r, 100));
    expect(title.value).toBe("evnx in real life");
    expect(slug.value).toBe("evnx-in-real-life");
  });
});
