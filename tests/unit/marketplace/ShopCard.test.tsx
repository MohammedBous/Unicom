import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ShopCard } from "@/components/marketplace/ShopCard";
import { SAMPLE_SHOPS } from "@/modules/marketplace/sample-data";

describe("ShopCard Component", () => {
  const verifiedShop = SAMPLE_SHOPS[0]; // Oakwood Artisan Bakery, verified: true

  it("renders shop name, location, and description", () => {
    render(<ShopCard shop={verifiedShop} />);

    expect(screen.getByText(verifiedShop.name)).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(`${verifiedShop.city}`, "i")),
    ).toBeInTheDocument();
    expect(screen.getByText(verifiedShop.description)).toBeInTheDocument();
    expect(screen.getByText(/Verified/i)).toBeInTheDocument();
    const img = screen.getByRole("img", { name: new RegExp(verifiedShop.name, "i") });
    expect(decodeURIComponent(img.getAttribute("src") ?? "")).toContain(
      verifiedShop.imageUrl,
    );
  });
});

