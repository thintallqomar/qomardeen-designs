import { createElement } from "react";
import { describe, expect, it } from "vitest";
import RuntimeErrorBoundary from "@/components/RuntimeErrorBoundary";

describe("RuntimeErrorBoundary", () => {
  it("replaces failed page content with its recovery screen", () => {
    const page = createElement("main", null, "Page");
    const recovery = createElement("main", null, "Reload page");
    const boundary = new RuntimeErrorBoundary({ children: page, fallback: recovery });

    expect(boundary.render()).toBe(page);

    boundary.state = RuntimeErrorBoundary.getDerivedStateFromError(new Error("module load failed"));

    expect(boundary.render()).toBe(recovery);
  });
});