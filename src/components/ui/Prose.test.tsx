import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Prose } from "@/components/ui/Prose";

describe("Prose inline markdown", () => {
  it("renders links nested inside bold list items", () => {
    const html = renderToStaticMarkup(
      <Prose content={"- **[پروفیل سبک](/پروفیل-سبک) و [پروفیل مبلی](/پروفیل-مبلی):** توضیح"} />,
    );
    expect(html).not.toContain("](/");
    expect(html).toContain("<strong>");
    expect(html).toContain("<a href=\"/پروفیل-سبک\">پروفیل سبک</a>");
    expect(html).toContain("<a href=\"/پروفیل-مبلی\">پروفیل مبلی</a>");
  });
});
