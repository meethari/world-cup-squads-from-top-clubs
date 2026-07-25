import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import CountryPage from "./CountryPage";

vi.mock("../data", () => ({
  findCountry: (name) =>
    name === "England"
      ? {
          country: "England",
          players: [
            { name: "Bukayo Saka", club: "Arsenal", position: "MF", league: "premier-league", logo: null },
            { name: "Casemiro", club: "Sao Paulo", position: "MF", league: null, logo: null },
          ],
        }
      : undefined,
}));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/country/:countryName" element={<CountryPage />} />
      </Routes>
    </MemoryRouter>
  );

describe("CountryPage", () => {
  it("renders a row per player with name and position", () => {
    renderAt("/country/England");
    expect(screen.getByRole("heading", { name: "England" })).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByText("Bukayo Saka")).toBeInTheDocument();
  });

  it("decodes the country name from the URL", () => {
    renderAt(`/country/${encodeURIComponent("England")}`);
    expect(screen.getByRole("heading", { name: "England" })).toBeInTheDocument();
  });

  it("shows a not-found heading and a back link for an unknown country", () => {
    renderAt("/country/Narnia");
    expect(screen.getByRole("heading", { name: "Country not found" })).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/");
  });

  it("omits the league line from the tooltip for non-Big-5 players", () => {
    renderAt("/country/England");
    expect(screen.getByText("Premier League")).toBeInTheDocument();
    const casemiroIcon = screen.getAllByText("SA")[0].closest(".club-icon");
    expect(casemiroIcon.querySelectorAll(".reveal-line")).toHaveLength(1);
  });

  it("toggles the pinned crest", async () => {
    const { container } = renderAt("/country/England");
    const icon = container.querySelector(".club-icon");
    await userEvent.click(icon);
    expect(icon).toHaveClass("pinned");
    await userEvent.click(icon);
    expect(icon).not.toHaveClass("pinned");
  });
});
