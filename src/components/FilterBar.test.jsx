import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FilterBar from "./FilterBar";

vi.mock("../data", () => ({
  ALL_CLUBS: [
    { clubLink: "Arsenal F.C.", club: "Arsenal", league: "premier-league" },
    { clubLink: "Real Madrid CF", club: "Real Madrid", league: "la-liga" },
    { clubLink: "Unknown FC", club: "Unknown", league: null },
  ],
}));

const setup = (props = {}) => {
  const handlers = {
    onChangeLeagues: vi.fn(),
    onChangeClubs: vi.fn(),
    onClearAll: vi.fn(),
  };
  render(<FilterBar selectedLeagues={[]} selectedClubs={[]} {...handlers} {...props} />);
  return handlers;
};

describe("FilterBar", () => {
  it("hides the clear button when nothing is selected", () => {
    setup();
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
  });

  it("shows the clear button once a filter is active", () => {
    setup({ selectedClubs: ["Arsenal F.C."] });
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });

  it("calls onClearAll when the clear button is pressed", async () => {
    const { onClearAll } = setup({ selectedLeagues: ["la-liga"] });
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it("reports league slugs on selection", async () => {
    const { onChangeLeagues } = setup();
    await userEvent.click(screen.getByText("All leagues"));
    await userEvent.click(screen.getByText("Serie A"));
    expect(onChangeLeagues).toHaveBeenCalledWith(["serie-a"]);
  });

  it("reports club links on selection", async () => {
    const { onChangeClubs } = setup();
    await userEvent.click(screen.getByText("All clubs"));
    await userEvent.click(screen.getByText("Real Madrid"));
    expect(onChangeClubs).toHaveBeenCalledWith(["Real Madrid CF"]);
  });

  it("appends to an existing club selection", async () => {
    const { onChangeClubs } = setup({ selectedClubs: ["Arsenal F.C."] });
    await userEvent.click(document.querySelectorAll(".rs__control")[1]);
    await userEvent.click(screen.getByText("Real Madrid"));
    expect(onChangeClubs).toHaveBeenCalledWith(["Arsenal F.C.", "Real Madrid CF"]);
  });

  it("renders selected values as chips", () => {
    setup({ selectedLeagues: ["premier-league", "bundesliga"] });
    expect(screen.getByText("Premier League")).toBeInTheDocument();
    expect(screen.getByText("Bundesliga")).toBeInTheDocument();
  });

  it("labels club options with their league, omitting it when unknown", async () => {
    setup();
    await userEvent.click(screen.getByText("All clubs"));
    expect(screen.getByText("La Liga")).toBeInTheDocument();
    expect(screen.getByText("Unknown").closest(".club-option").textContent).toBe("Unknown");
  });
});
