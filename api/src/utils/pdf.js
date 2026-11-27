const page = { width: 595, height: 842 };

const safeText = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\\()]/g, "\\$&");

const rgb = ([red, green, blue]) =>
  `${(red / 255).toFixed(3)} ${(green / 255).toFixed(3)} ${(blue / 255).toFixed(3)}`;
const fill = (color) => `${rgb(color)} rg`;
const stroke = (color) => `${rgb(color)} RG`;
const rectangle = (x, y, width, height, color) =>
  `${fill(color)}\n${x} ${y} ${width} ${height} re f`;
const border = (x, y, width, height, color) =>
  `${stroke(color)}\n0.8 w\n${x} ${y} ${width} ${height} re S`;
const text = (value, x, y, size, font = "F1", color = [21, 40, 71]) =>
  `BT\n/${font} ${size} Tf\n${fill(color)}\n1 0 0 1 ${x} ${y} Tm\n(${safeText(value)}) Tj\nET`;

const createPdf = (content) => {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf);
};

export function createBrandedPdf({ title, subtitle, status, fields, accessCode }) {
  const navy = [9, 43, 101];
  const blue = [7, 93, 189];
  const yellow = [255, 197, 47];
  const ink = [21, 40, 71];
  const muted = [99, 119, 145];
  const pale = [238, 245, 253];
  const green = [24, 120, 84];
  const content = [
    rectangle(0, 0, page.width, page.height, [248, 251, 255]),
    rectangle(0, 642, page.width, 200, navy),
    rectangle(0, 642, page.width, 8, yellow),
    rectangle(48, 746, 42, 42, yellow),
    text("A", 61, 757, 24, "F2", navy),
    text("AUREA PARK", 104, 772, 17, "F2", [255, 255, 255]),
    text("SEU LUGAR PARA VIVER MAIS", 104, 755, 8, "F2", [190, 216, 250]),
    text("AUREA PASS", 444, 772, 10, "F2", [190, 216, 250]),
    text("DOCUMENTO DIGITAL", 421, 755, 8, "F1", [190, 216, 250]),
    text(title, 48, 697, 28, "F2", [255, 255, 255]),
    text(subtitle, 48, 676, 11, "F1", [215, 237, 255]),
    rectangle(48, 605, 499, 1, [209, 225, 242]),
    rectangle(48, 558, 499, 32, pale),
    text("STATUS", 64, 570, 8, "F2", muted),
    rectangle(416, 563, 111, 22, [225, 245, 234]),
    text(status, 432, 570, 10, "F2", green),
    text("INFORMACOES DO DOCUMENTO", 48, 533, 10, "F2", blue),
  ];

  fields.forEach(({ label, value }, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = 48 + column * 252;
    const y = 455 - row * 76;
    content.push(
      rectangle(x, y, 235, 56, [255, 255, 255]),
      border(x, y, 235, 56, [219, 230, 242]),
      text(label.toUpperCase(), x + 15, y + 37, 8, "F2", muted),
      text(value, x + 15, y + 18, 12, "F2", ink),
    );
  });

  const codeBoxY = 214;
  content.push(
    rectangle(48, codeBoxY, 499, 118, navy),
    rectangle(48, codeBoxY + 110, 499, 8, yellow),
    rectangle(68, codeBoxY + 22, 5, 74, yellow),
    text("CODIGO DE ACESSO", 88, codeBoxY + 83, 9, "F2", [190, 216, 250]),
    text(accessCode, 88, codeBoxY + 56, 15, "F2", [255, 255, 255]),
    text("Apresente este documento na entrada do parque.", 88, codeBoxY + 29, 10, "F1", [215, 237, 255]),
    text("Aurea Park  |  Documento digital", 48, 74, 9, "F1", muted),
    text("Gerado para uso pessoal do titular.", 355, 74, 9, "F1", muted),
  );
  return createPdf(content.join("\n"));
}
