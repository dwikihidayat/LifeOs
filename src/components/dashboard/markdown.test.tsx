import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Markdown, markdownToPlainText } from "./markdown";

const sample = `# Judul Utama

Ini adalah paragraf biasa dengan **teks tebal** dan *teks miring* dan ~~coret~~.

## Subjudul

### Bagian Pertama

- Item pertama
- Item kedua
  - Item bersarang

### Checklist

- [x] Membuat catatan
- [ ] Memperbaiki format
- [ ] Menyimpan catatan

### Numbered List

1. Langkah pertama
2. Langkah kedua

> Ini adalah contoh blockquote.

Contoh kode: \`console.log("Hello World")\`

\`\`\`js
const hello = "world";
\`\`\`

---

| Kolom | Nilai |
| ----- | ----- |
| A     | 1     |
| B     | 2     |
`;

describe("Markdown", () => {
  it("renders markdown source as visual elements", () => {
    const html = renderToStaticMarkup(<Markdown content={sample} />);

    expect(html).toContain("<h1");
    expect(html).toContain("<h2");
    expect(html).toContain("<h3");
    expect(html).toContain("<strong");
    expect(html).toContain("teks tebal");
    expect(html).toContain("<em");
    expect(html).toContain("teks miring");
    expect(html).toContain("<del");
    expect(html).toContain("coret");
    expect(html).toContain("<ul");
    expect(html).toContain("<ol");
    expect(html).toContain("<blockquote");
    expect(html).toContain("<code");
    expect(html).toContain("<hr");
    expect(html).toContain("<table");
    expect(html).toContain('type="checkbox"');
    expect(html).not.toContain("## Subjudul");
  });

  it("strips markdown syntax for plain-text previews", () => {
    const text = markdownToPlainText(sample);
    expect(text).not.toContain("##");
    expect(text).not.toContain("**");
    expect(text).toContain("Judul Utama");
    expect(text).toContain("teks tebal");
    expect(text).toContain("Item pertama");
  });
});
