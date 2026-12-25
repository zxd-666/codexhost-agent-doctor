// Standalone writer adapted from prompt-templates. All external text stays in inline strings, never formulas.
const encoder = new TextEncoder();
const mainNs = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const relNs =
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const xmlHead = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++)
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// fields: [offset, byteLength (2 or 4), value]
function record(length, fields) {
  const bytes = new Uint8Array(length);
  const view = new DataView(bytes.buffer);
  for (const [offset, size, value] of fields) {
    if (size === 2) view.setUint16(offset, value, true);
    else view.setUint32(offset, value, true);
  }
  return bytes;
}

// Stored (uncompressed) ZIP with UTF-8 names.
function zip(files, type) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [name, text] of files) {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(text);
    const crc = crc32(data);
    const shared = [
      [8, 2, 0x0800],
      [10, 2, 0],
      [12, 2, 0],
      [14, 2, 0x21],
      [16, 4, crc],
      [20, 4, data.length],
      [24, 4, data.length],
      [28, 2, nameBytes.length],
    ];
    // Local headers use the same fields as the central directory, shifted 2 bytes earlier.
    const local = record(30, [
      [0, 4, 0x04034b50],
      [4, 2, 20],
      ...shared.map(([at, size, value]) => [at - 2, size, value]),
    ]);
    const central = record(46, [
      [0, 4, 0x02014b50],
      [4, 2, 20],
      [6, 2, 20],
      ...shared,
      [42, 4, offset],
    ]);
    parts.push(local, nameBytes, data);
    directory.push(central, nameBytes);
    offset += local.length + nameBytes.length + data.length;
  }
  const directorySize = directory.reduce(
    (total, part) => total + part.length,
    0,
  );
  const end = record(22, [
    [0, 4, 0x06054b50],
    [8, 2, files.length],
    [10, 2, files.length],
    [12, 4, directorySize],
    [16, 4, offset],
  ]);
  return new Blob([...parts, ...directory, end], { type });
}

function escapeXml(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  return (
    text
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
      // Excel reads _xHHHH_ as an escaped character, so a literal one needs its underscore escaped.
      .replace(/_(?=x[0-9a-f]{4}_)/gi, "_x005F_")
      .replace(/[&<>"]/g, (char) => entities[char])
  );
}

export function writeWorkbook({ sheetName, header, rows, widths }) {
  if (rows.length >= 1048576) throw Error("Excel sheet row limit");
  const colors = {
    system: "F6EAF4",
    input: "E8F1FF",
    calls: "FFF0DB",
    output: "E1F6EC",
    activity: "EEF0F3",
  };
  const groups = Object.keys(colors);
  const cell = (value, row, index, style) => {
    const address = String.fromCharCode(65 + index) + row;
    const attrs = `r="${address}" s="${style}"`;
    if (typeof value === "number") return `<c ${attrs}><v>${value}</v></c>`;
    return `<c ${attrs} t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
  };
  const heading = header.map((value, i) => cell(value, 1, i, 2)).join("");
  const sheetRows = rows.map(({ values, group }, i) => {
    const index = i + 2;
    const cells = values.map((value, c) =>
      cell(value, index, c, c === 3 ? 3 + groups.indexOf(group) : 1),
    );
    const lines = values[6]
      .split("\n")
      .reduce((sum, s) => sum + Math.max(1, Math.ceil(s.length / 52)), 0);
    const height = Math.min(120, Math.max(32, lines * 16 + 8));
    return `<row r="${index}" ht="${height}" customHeight="1">${cells.join("")}</row>`;
  });
  const cols = widths.map(
    (width, i) =>
      `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`,
  );
  const sheet =
    `${xmlHead}<worksheet xmlns="${mainNs}"><sheetViews><sheetView workbookViewId="0">` +
    '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    `<cols>${cols.join("")}</cols><sheetData><row r="1" ht="26" customHeight="1">${heading}</row>${sheetRows.join("")}</sheetData><autoFilter ref="A1:H${rows.length + 1}"/></worksheet>`;
  const fills = ["253C56", ...Object.values(colors)].map(
    (color) =>
      `<fill><patternFill patternType="solid"><fgColor rgb="FF${color}"/><bgColor indexed="64"/></patternFill></fill>`,
  );
  const styles =
    `${xmlHead}<styleSheet xmlns="${mainNs}">` +
    '<fonts count="2"><font><sz val="11"/><color rgb="FF243647"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
    `<fills count="${2 + fills.length}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fills.join("")}</fills>` +
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    `<cellXfs count="${2 + fills.length}"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
    [0, ...fills.map((_, i) => i + 2)]
      .map(
        (fill) =>
          `<xf numFmtId="0" fontId="${fill === 2 ? 1 : 0}" fillId="${fill}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="${fill === 2 ? "center" : "top"}" wrapText="1"/></xf>`,
      )
      .join("") +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  const relationship = (id, kind, target) =>
    `<Relationship Id="${id}" Type="${relNs}/${kind}" Target="${target}"/>`;
  const relationships = (items) =>
    `${xmlHead}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items.join("")}</Relationships>`;
  const contentType = (part, kind) =>
    `<Override PartName="${part}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${kind}+xml"/>`;
  return zip(
    [
      [
        "[Content_Types].xml",
        `${xmlHead}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          contentType("/xl/workbook.xml", "sheet.main") +
          contentType("/xl/worksheets/sheet1.xml", "worksheet") +
          contentType("/xl/styles.xml", "styles") +
          "</Types>",
      ],
      [
        "_rels/.rels",
        relationships([
          relationship("rId1", "officeDocument", "xl/workbook.xml"),
        ]),
      ],
      [
        "xl/workbook.xml",
        `${xmlHead}<workbook xmlns="${mainNs}" xmlns:r="${relNs}"><sheets>` +
          `<sheet name="${escapeXml(sheetName.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      ],
      [
        "xl/_rels/workbook.xml.rels",
        relationships([
          relationship("rId1", "worksheet", "worksheets/sheet1.xml"),
          relationship("rId2", "styles", "styles.xml"),
        ]),
      ],
      ["xl/styles.xml", styles],
      ["xl/worksheets/sheet1.xml", sheet],
    ],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}
