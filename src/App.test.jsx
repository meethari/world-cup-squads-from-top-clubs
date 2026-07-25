import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("./pages/HomePage", () => ({ default: () => <div>home page</div> }));
vi.mock("./pages/CountryPage", () => ({ default: () => <div>country page</div> }));

describe("App", () => {
  it("renders the home page at the root path", () => {
    window.history.pushState({}, "", "/");
    render(<App />);
    expect(screen.getByText("home page")).toBeInTheDocument();
  });

  it("renders the country page at /country/:countryName", () => {
    window.history.pushState({}, "", "/country/England");
    render(<App />);
    expect(screen.getByText("country page")).toBeInTheDocument();
  });

  it("renders nothing for an unknown path", () => {
    window.history.pushState({}, "", "/nope");
    render(<App />);
    expect(screen.queryByText("home page")).toBeNull();
    expect(screen.queryByText("country page")).toBeNull();
  });
});
