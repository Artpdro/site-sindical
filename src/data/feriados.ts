export type TipoFeriado = "Nacional" | "Municipal" | "Nacional e Municipal";

export interface Feriado {
  /** AAAA-MM-DD */
  data: string;
  nome: string;
  tipo: TipoFeriado;
  lei: string;
}

/** Data da Páscoa (algoritmo de Meeus/Jones/Butcher), em UTC. */
const pascoa = (ano: number): Date => {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(ano, mes - 1, dia));
};

const somaDias = (d: Date, dias: number): string => {
  const r = new Date(d);
  r.setUTCDate(r.getUTCDate() + dias);
  return r.toISOString().slice(0, 10);
};

/** Feriados nacionais e municipais (Garanhuns/PE – Lei Municipal nº 4.752/2021) do ano informado. */
export const feriadosDoAno = (ano: number): Feriado[] => {
  const f = (mmdd: string, nome: string, lei: string): Feriado => ({ data: `${ano}-${mmdd}`, nome, tipo: "Nacional", lei });
  const lista: Feriado[] = [
    f("01-01", "Confraternização Universal", "Lei nº 10.607/2002"),
    { data: somaDias(pascoa(ano), -2), nome: "Paixão de Cristo (Sexta-Feira da Paixão)", tipo: "Nacional e Municipal", lei: "Lei nº 9.093/1995; Lei Municipal nº 4.752/2021" },
    { data: `${ano}-02-04`, nome: "Elevação de Garanhuns à categoria de Cidade", tipo: "Municipal", lei: "Lei Municipal nº 4.752/2021" },
    { data: somaDias(pascoa(ano), 60), nome: "Corpus Christi", tipo: "Municipal", lei: "Lei Municipal nº 4.752/2021" },
    { data: `${ano}-06-13`, nome: "Santo Antônio – Padroeiro de Garanhuns", tipo: "Municipal", lei: "Lei Municipal nº 4.752/2021" },
    { data: `${ano}-06-24`, nome: "São João", tipo: "Municipal", lei: "Lei Municipal nº 4.752/2021" },
    f("04-21", "Tiradentes", "Lei nº 10.607/2002"),
    f("05-01", "Dia do Trabalhador", "Lei nº 10.607/2002"),
    f("09-07", "Independência do Brasil", "Lei nº 10.607/2002"),
    f("10-12", "Nossa Senhora Aparecida", "Lei nº 6.802/1980"),
    f("11-02", "Finados", "Lei nº 10.607/2002"),
    f("11-15", "Proclamação da República", "Lei nº 10.607/2002"),
    f("11-20", "Dia da Consciência Negra", "Lei nº 14.759/2023"),
    f("12-25", "Natal", "Lei nº 10.607/2002"),
  ];
  return lista.sort((x, y) => x.data.localeCompare(y.data));
};

export const anosFeriados = [2026, 2027];
