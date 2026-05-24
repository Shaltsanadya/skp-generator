const SATUAN = [
  "", "Satu", "Dua", "Tiga", "Empat", "Lima",
  "Enam", "Tujuh", "Delapan", "Sembilan",
];

function terbilangGroup(n: number): string {
  if (n === 0) return "";
  if (n < 10) return SATUAN[n];
  if (n === 10) return "Sepuluh";
  if (n === 11) return "Sebelas";
  if (n < 20) return SATUAN[n - 10] + " Belas";
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return SATUAN[tens] + " Puluh" + (ones > 0 ? " " + SATUAN[ones] : "");
  }
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const prefix = hundreds === 1 ? "Seratus" : SATUAN[hundreds] + " Ratus";
  return prefix + (rest > 0 ? " " + terbilangGroup(rest) : "");
}

export function terbilang(n: number): string {
  if (n === 0) return "Nol";
  if (n < 0) return "Minus " + terbilang(-n);

  let remaining = Math.floor(n);
  const parts: string[] = [];

  if (remaining >= 1_000_000_000) {
    const b = Math.floor(remaining / 1_000_000_000);
    parts.push(terbilangGroup(b) + " Miliar");
    remaining %= 1_000_000_000;
  }
  if (remaining >= 1_000_000) {
    const m = Math.floor(remaining / 1_000_000);
    parts.push(terbilangGroup(m) + " Juta");
    remaining %= 1_000_000;
  }
  if (remaining >= 1_000) {
    const k = Math.floor(remaining / 1_000);
    parts.push(k === 1 ? "Seribu" : terbilangGroup(k) + " Ribu");
    remaining %= 1_000;
  }
  if (remaining > 0) {
    parts.push(terbilangGroup(remaining));
  }

  return parts.join(" ");
}

const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatDateID(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  if (!year || !month || !day) return dateStr;
  return `${parseInt(day)} ${BULAN[parseInt(month) - 1]} ${year}`;
}

export function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID").format(n);
}
