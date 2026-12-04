import type {
  ExportArchiveEntry,
  VerifiedExportArchive,
  ExportPlan,
  ExportArchive,
} from "@/export/export-model";

const encoder = new TextEncoder();

function bytesFromText(value: string) {
  return encoder.encode(value);
}

function concatBytes(parts: Uint8Array[]) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value =
        value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeU16(view: DataView, offset: number, value: number) {
  view.setUint16(offset, value, true);
}

function writeU32(view: DataView, offset: number, value: number) {
  view.setUint32(offset, value >>> 0, true);
}

function validateEntryNames(entries: readonly ExportArchiveEntry[]) {
  const names = new Set<string>();
  for (const entry of entries) {
    if (
      entry.name.length === 0 ||
      entry.name.startsWith("/") ||
      entry.name.split("/").includes("..") ||
      names.has(entry.name)
    ) {
      throw new Error(`INVALID_EXPORT_ENTRY:${entry.name}`);
    }
    names.add(entry.name);
  }
}

export function buildZipArchive(entries: readonly ExportArchiveEntry[]) {
  validateEntryNames(entries);
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = bytesFromText(entry.name);
    const data =
      typeof entry.data === "string" ? bytesFromText(entry.data) : entry.data;
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    writeU32(localView, 0, 0x04034b50);
    writeU16(localView, 4, 20);
    writeU16(localView, 6, 0x0800);
    writeU16(localView, 8, 0);
    writeU16(localView, 10, 0);
    writeU16(localView, 12, 0);
    writeU32(localView, 14, crc);
    writeU32(localView, 18, data.length);
    writeU32(localView, 22, data.length);
    writeU16(localView, 26, name.length);
    writeU16(localView, 28, 0);
    local.set(name, 30);
    localParts.push(local, data);

    const central = new Uint8Array(46 + name.length);
    const centralView = new DataView(central.buffer);
    writeU32(centralView, 0, 0x02014b50);
    writeU16(centralView, 4, 20);
    writeU16(centralView, 6, 20);
    writeU16(centralView, 8, 0x0800);
    writeU16(centralView, 10, 0);
    writeU16(centralView, 12, 0);
    writeU16(centralView, 14, 0);
    writeU32(centralView, 16, crc);
    writeU32(centralView, 20, data.length);
    writeU32(centralView, 24, data.length);
    writeU16(centralView, 28, name.length);
    writeU16(centralView, 30, 0);
    writeU16(centralView, 32, 0);
    writeU16(centralView, 34, 0);
    writeU16(centralView, 36, 0);
    writeU32(centralView, 38, 0);
    writeU32(centralView, 42, offset);
    central.set(name, 46);
    centralParts.push(central);
    offset += local.length + data.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  writeU32(endView, 0, 0x06054b50);
  writeU16(endView, 4, 0);
  writeU16(endView, 6, 0);
  writeU16(endView, 8, entries.length);
  writeU16(endView, 10, entries.length);
  writeU32(endView, 12, centralSize);
  writeU32(endView, 16, offset);
  writeU16(endView, 20, 0);
  return concatBytes([...localParts, ...centralParts, end]);
}

export function verifyExportArchive(
  archive: ExportArchive,
  plan: ExportPlan,
): VerifiedExportArchive {
  const names = archive.entries.map((entry) => entry.name);
  if (
    archive.filename !== plan.filename ||
    names.length !== plan.entryNames.length ||
    names.some((name, index) => name !== plan.entryNames[index])
  ) {
    throw new Error("EXPORT_ARCHIVE_PLAN_MISMATCH");
  }
  const zip = buildZipArchive(archive.entries);
  return {
    archive,
    receipt: {
      filename: archive.filename,
      target: plan.request.target,
      artifactId: plan.request.artifactId,
      artifactRevision: plan.request.artifactRevision,
      entryCount: archive.entries.length,
      byteLength: zip.byteLength,
      manifestFormat: plan.manifest.format,
    },
  };
}
