import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GITHUB_URL, INSTAGRAM_URL, LINKEDIN_URL } from "@/lib/profile";
import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  it.each([
    ["instagram", INSTAGRAM_URL],
    ["github", GITHUB_URL],
    ["linkedin", LINKEDIN_URL],
  ])("enlaza %s", (label, href) => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");

    expect(within(footer).getByRole("link", { name: label })).toHaveAttribute(
      "href",
      href,
    );
  });

  it("firma con roahoki :)", () => {
    render(<SiteFooter />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent("roahoki :)");
  });
});
