export type DocumentoCategoria =
  | "cct-comercio" | "aditivo-comercio"
  | "cct-supermercado" | "aditivo-supermercado"
  | "complementar";

export interface Documento {
  id: string;
  titulo: string;
  descricao?: string;
  /** Ano ou vigência, ex.: "2026/2027" */
  vigencia?: string;
  /** URL do PDF (visualização e download) */
  url: string;
}

/**
 * Documentos do Sindilojas Garanhuns. PDFs ficam em /public/documentos.
 * Usado somente como contingência: o conteúdo publicado vem do banco (painel /admin),
 * semeado pela migração 004. Ordem: mais recente primeiro.
 */
export const documentos: Record<DocumentoCategoria, Documento[]> = {
  "cct-comercio": [
    {
      id: "cct-comercio-2026-2027",
      titulo: "Convenção Coletiva de Trabalho 2026/2027 – Comércio",
      vigencia: "Vigência: 01/03/2026 a 28/02/2027",
      descricao: "Empregados do Comércio Varejista de Garanhuns/PE – Registro MTE PE000541/2026",
      url: "/documentos/cct-comercio-garanhuns-2026-2027.pdf",
    },
  ],
  "aditivo-comercio": [
    {
      id: "aditivo-comercio-pe001530-2026",
      titulo: "Termo Aditivo à CCT 2026/2027 – Jornada de trabalho (Comércio)",
      vigencia: "Vigência: 01/12/2026 a 28/02/2027",
      descricao: "Adequação da jornada e do repouso semanal à Emenda Constitucional nº 141/2026 – Registro MTE PE001530/2026 (21/12/2026)",
      url: "/documentos/termo-aditivo-comercio-garanhuns-2026-2027-pe001530.pdf",
    },
  ],
  "cct-supermercado": [
    {
      id: "cct-supermercados-2026-2027",
      titulo: "Convenção Coletiva de Trabalho 2026/2027 – Supermercados",
      vigencia: "Vigência: 01/05/2026 a 30/04/2027",
      descricao: "Empregados nas Empresas de Supermercados e Similares – Registro MTE PE000882/2026 (28/08/2026)",
      url: "/documentos/cct-supermercados-garanhuns-2026-2027.pdf",
    },
    {
      id: "cct-supermercados-2025-2027",
      titulo: "Convenção Coletiva de Trabalho 2025/2027 – Supermercados",
      vigencia: "Vigência: 01/05/2025 a 30/04/2027",
      descricao: "Empregados nas Empresas de Supermercados e Similares – Registro MTE PE000861/2025 (15/07/2025)",
      url: "/documentos/cct-supermercados-garanhuns-2025-2027.pdf",
    },
  ],
  "aditivo-supermercado": [
    {
      id: "aditivo-supermercados-pe001449-2026",
      titulo: "Termo Aditivo à CCT 2026/2027 – Jornada de trabalho (Supermercados)",
      vigencia: "Vigência: 16/12/2026 a 30/04/2027",
      descricao: "Adequação da jornada e da escala 5x2 à Emenda Constitucional nº 141/2026 – Registro MTE PE001449/2026 (11/12/2026)",
      url: "/documentos/termo-aditivo-supermercados-garanhuns-2026-2027-pe001449.pdf",
    },
    {
      id: "aditivo-supermercados-pe000989-2026",
      titulo: "Termo Aditivo à CCT 2026/2027 – Dia do Mercadeiro (Supermercados)",
      vigencia: "Vigência: 01/05/2026 a 30/04/2027",
      descricao: "Flexibilização da abertura em 19/10/2026 – Registro MTE PE000989/2026 (24/09/2026)",
      url: "/documentos/termo-aditivo-supermercados-garanhuns-2026-2027-pe000989.pdf",
    },
  ],
  complementar: [],
};
