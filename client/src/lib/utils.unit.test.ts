import { toReadableDate } from "./utils";
import { describe, expect, it } from "vitest";

describe("toReadableDate", () => {
  it("should return the date in a readable french format", async () => {
    // Arrange
    const date = new Date("2025/06/30");
    
    // Act
    const result = toReadableDate(date);

    // Assert (Vitest)
    expect(result).toEqual("lundi 30 juin 2025");
  });
});