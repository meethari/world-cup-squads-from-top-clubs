import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ClubIcon from "./ClubIcon";

const player = { name: "Bukayo Saka", club: "Arsenal", logo: "/clubs/arsenal.svg" };

describe("ClubIcon", () => {
  it("renders the crest with the club as alt text", () => {
    render(<ClubIcon player={player} tooltip={["Bukayo Saka"]} />);
    expect(screen.getByAltText("Arsenal")).toHaveAttribute("src", "/clubs/arsenal.svg");
  });

  it("falls back to the first two letters of the club when there is no logo", () => {
    render(<ClubIcon player={{ ...player, logo: null }} tooltip={[]} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("AR")).toBeInTheDocument();
  });

  it("renders one line per tooltip entry", () => {
    render(<ClubIcon player={player} tooltip={["Bukayo Saka", "Arsenal", "Premier League"]} />);
    expect(screen.getByText("Premier League")).toBeInTheDocument();
    expect(document.querySelectorAll(".reveal-line")).toHaveLength(3);
  });

  it("applies the pinned class only when pinned", () => {
    const { container, rerender } = render(<ClubIcon player={player} tooltip={[]} />);
    expect(container.firstChild).not.toHaveClass("pinned");
    rerender(<ClubIcon player={player} tooltip={[]} pinned />);
    expect(container.firstChild).toHaveClass("pinned");
  });

  it("calls onClick and stops the event from bubbling", async () => {
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    render(
      <div onClick={onParentClick}>
        <ClubIcon player={player} tooltip={[]} onClick={onClick} />
      </div>
    );
    await userEvent.click(screen.getByAltText("Arsenal"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it("does not throw when clicked without an onClick handler", async () => {
    render(<ClubIcon player={player} tooltip={[]} />);
    await userEvent.click(screen.getByAltText("Arsenal"));
  });
});
