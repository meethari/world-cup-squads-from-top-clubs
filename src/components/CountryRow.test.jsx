import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import CountryRow from "./CountryRow";

const players = [
  { name: "Bukayo Saka", club: "Arsenal", league: "premier-league", logo: "/clubs/arsenal.svg" },
  { name: "Harry Kane", club: "Bayern Munich", league: "bundesliga", logo: null },
];

const renderRow = (country = "England") =>
  render(
    <MemoryRouter>
      <CountryRow country={country} players={players} />
    </MemoryRouter>
  );

describe("CountryRow", () => {
  it("shows the country name and its player count", () => {
    renderRow();
    expect(screen.getByText("England")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("links to the country page with an encoded name", () => {
    renderRow("Côte d'Ivoire");
    expect(screen.getByRole("link")).toHaveAttribute("href", `/country/${encodeURIComponent("Côte d'Ivoire")}`);
  });

  it("renders a tooltip of name, club and readable league per icon", () => {
    renderRow();
    expect(screen.getByText("Premier League")).toBeInTheDocument();
    expect(screen.getByText("Bundesliga")).toBeInTheDocument();
  });

  it("pins the clicked icon and unpins it when clicked again", async () => {
    const { container } = renderRow();
    const icons = container.querySelectorAll(".club-icon");
    await userEvent.click(icons[0]);
    expect(icons[0]).toHaveClass("pinned");
    await userEvent.click(icons[0]);
    expect(icons[0]).not.toHaveClass("pinned");
  });

  it("pins only one icon at a time", async () => {
    const { container } = renderRow();
    const icons = container.querySelectorAll(".club-icon");
    await userEvent.click(icons[0]);
    await userEvent.click(icons[1]);
    expect(icons[0]).not.toHaveClass("pinned");
    expect(icons[1]).toHaveClass("pinned");
  });
});
