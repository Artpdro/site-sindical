import { describe, it, expect } from "vitest";
import { validateDocumentFile, formatBytes, MAX_DOCUMENT_BYTES } from "@/lib/documents";

const fake = (name: string, bytes: number[], size = bytes.length) => ({
  name, size, slice: () => ({ arrayBuffer: async () => new Uint8Array(bytes).buffer }),
}) as unknown as File;

describe("validateDocumentFile", () => {
  it("aceita PDF, DOCX e PNG válidos", async () => {
    expect(await validateDocumentFile(fake("a.pdf", [0x25, 0x50, 0x44, 0x46, 0x2d]))).toBeNull();
    expect(await validateDocumentFile(fake("a.docx", [0x50, 0x4b, 0x03, 0x04]))).toBeNull();
    expect(await validateDocumentFile(fake("A.PNG", [0x89, 0x50, 0x4e, 0x47]))).toBeNull();
  });
  it("rejeita extensão não permitida", async () => {
    expect(await validateDocumentFile(fake("x.exe", [0x4d, 0x5a]))).toMatch(/Formato não permitido/);
    expect(await validateDocumentFile(fake("x.php", [0x3c, 0x3f]))).toMatch(/Formato não permitido/);
    expect(await validateDocumentFile(fake("sem-extensao", [1]))).toMatch(/Formato não permitido/);
  });
  it("rejeita conteúdo que não corresponde à extensão (ex.: script renomeado para .pdf)", async () => {
    expect(await validateDocumentFile(fake("evil.pdf", [0x3c, 0x3f, 0x70, 0x68, 0x70]))).toMatch(/não corresponde/);
  });
  it("rejeita arquivo vazio, grande demais e nome com dupla extensão perigosa", async () => {
    expect(await validateDocumentFile(fake("a.pdf", [], 0))).toMatch(/vazio/);
    expect(await validateDocumentFile(fake("a.pdf", [0x25, 0x50, 0x44, 0x46], MAX_DOCUMENT_BYTES + 1))).toMatch(/excede/);
    expect(await validateDocumentFile(fake("a.php.pdf", [0x25, 0x50, 0x44, 0x46]))).toMatch(/Nome de arquivo/);
  });
});

describe("formatBytes", () => {
  it("formata KB e MB", () => {
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
    expect(formatBytes(null)).toBe("");
  });
});
