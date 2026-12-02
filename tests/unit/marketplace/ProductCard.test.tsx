import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { SAMPLE_PRODUCTS } from "@/modules/marketplace/sample-data";

describe("ProductCard Component", () => {
  const sampleProduct = SAMPLE_PRODUCTS[0]; // Sourdough loaf: retail 5.5, pro 3.2

  it("renders product name, shop name, photo, and retail price", () => {
    render(<ProductCard product={sampleProduct} canViewProPrice={false} />);

    expect(screen.getByText(sampleProduct.name)).toBeInTheDocument();
    expect(screen.getByText(sampleProduct.shopName)).toBeInTheDocument();
    expect(screen.getByText(/€5.50/)).toBeInTheDocument();
    const img = screen.getByRole("img", { name: sampleProduct.name });
    expect(decodeURIComponent(img.getAttribute("src") ?? "")).toContain(
      sampleProduct.imageUrl,
    );
  });

  it("hides professional wholesale price when canViewProPrice is false", () => {
    render(<ProductCard product={sampleProduct} canViewProPrice={false} />);

    expect(screen.queryByText(/B2B Pro Price/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/€3.20/)).not.toBeInTheDocument();
    expect(
      screen.getByText(/Available for verified shop owners/i),
    ).toBeInTheDocument();
  });

  it("reveals professional wholesale price when canViewProPrice is true", () => {
    render(<ProductCard product={sampleProduct} canViewProPrice={true} />);

    expect(screen.getByText(/B2B Pro Price/i)).toBeInTheDocument();
    expect(screen.getByText(/€3.20/)).toBeInTheDocument();
  });
});

