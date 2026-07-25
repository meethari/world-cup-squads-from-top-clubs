import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "./HomePage";

const computeHomeRows = vi.fn();

vi.mock("../data", () => ({
  ALL_CLUBS: [{ clubLink: "Arsenal", club: "Arsenal", league: "premier-league" }],
  computeHomeRows: (args) => computeHomeRows(args),
}));

const row = (country) => ({
  country,
  players: [{ name: "P", club: "Arsenal", league: "premier-league", logo: null }],
});

const renderHome = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );

describe("HomePage", () => {
  beforeEach(() => {
    computeHomeRows.mockReset();
    computeHomeRows.mockReturnValue([row("England"), row("Brazil")]);
  });

  it("starts with no filters selected", () => {
    renderHome();
    expect(computeHomeRows).toHaveBeenCalledWith({ leagues: [], clubs: [] });
  });

  it("renders one row per country", () => {
    renderHome();
    expect(screen.getByText("England")).toBeInTheDocument();
    expect(screen.getByText("Brazil")).toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", () => {
    computeHomeRows.mockReturnValue([]);
    renderHome();
    expect(screen.getByText("No players match the selected filters.")).toBeInTheDocument();
  });

  it("recomputes rows when a league filter is selected", async () => {
    renderHome();
    await userEvent.click(screen.getByText("All leagues"));
    await userEvent.click(screen.getByText("La Liga"));
    expect(computeHomeRows).toHaveBeenLastCalledWith({ leagues: ["la-liga"], clubs: [] });
  });

  it("clears filters via the clear button", async () => {
    renderHome();
    await userEvent.click(screen.getByText("All leagues"));
    await userEvent.click(screen.getByText("La Liga"));
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(computeHomeRows).toHaveBeenLastCalledWith({ leagues: [], clubs: [] });
  });
});
