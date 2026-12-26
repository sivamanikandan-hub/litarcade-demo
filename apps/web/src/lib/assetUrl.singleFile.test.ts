import { describe, expect, it } from "vitest";
import { assetUrl } from "./assetUrl.singleFile";

describe("images packed into the one-file build", () => {
  it("returns an avatar as a data URL, with or without a leading slash", () => {
    expect(assetUrl("looks/avatars/f1.webp")).toMatch(/^data:image\/webp;base64,/);
    expect(assetUrl("/looks/avatars/f1.webp")).toBe(assetUrl("looks/avatars/f1.webp"));
  });

  it("returns nothing (no broken network request) for a file that isn't packed", () => {
    expect(assetUrl("looks/avatars/missing.webp")).toBe("");
  });
});
