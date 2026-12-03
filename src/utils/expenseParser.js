const NUMEROS_LETRAS = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5,
  seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11,
  doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20,
  veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50,
  sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100,
  doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500,
  seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900,
};

const PALABRAS_LISTA = Object.keys(NUMEROS_LETRAS).join('|');
const PALABRAS_MILLON_REGEX = new RegExp(`(?:^|\\s)(${PALABRAS_LISTA})\\s+millones?\\b`, 'g');
const PALABRAS_MIL_REGEX = new RegExp(`(?:^|\\s)(${PALABRAS_LISTA})\\s+mil\\b`, 'g');

export function parseExpenseText(rawText, defaultLabel = 'Gasto diario') {
  if (!rawText || typeof rawText !== 'string') return null;

  let text = rawText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u00A0\u202F\s]+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\$/g, '')
    .replace(/\bpesos?\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // 0. "medio millon" -> "500000"
  text = text.replace(/\bmedio\s+millones?\b/g, '500000');

  // 1. Millones en letras -> "15000000"
  text = text.replace(
    PALABRAS_MILLON_REGEX,
    (_, palabra) => ` ${NUMEROS_LETRAS[palabra] * 1000000}`
  ).trim();

  // 2. Millones con dígito -> "15 millones", "1,5 millones"
  text = text.replace(
    /(\d+(?:[.,]\d+)?)\s*millones?\b/g,
    (_, num) => `${Math.round(parseFloat(num.replace(',', '.')) * 1000000)}`
  );

  // 3. Miles en letras -> "895000"
  text = text.replace(
    PALABRAS_MIL_REGEX,
    (_, palabra) => ` ${NUMEROS_LETRAS[palabra] * 1000}`
  ).trim();

  // 4. Miles con dígito -> "895 mil", "15mil"
  text = text.replace(
    /(\d+(?:[.,]\d+)?)\s*mil\b/g,
    (_, num) => `${Math.round(parseFloat(num.replace(',', '.')) * 1000)}`
  );

  // 5. Separadores de miles con punto o coma (ej: "15.895.327" o "15,895,327" -> "15895327")
  text = text.replace(
    /^(\d{1,3})(?:[.,](\d{3}))+\b/,
    (match) => match.replace(/[.,]/g, '')
  );

  // 6. Bloques numéricos separados por espacio al inicio
  text = text.replace(/^(\d+(?:\s+\d+)+)\b/, (match) => {
    const tokens = match.split(/\s+/);
    const nums = tokens.map(Number);

    // Caso A: grupos de 3 dígitos separados por espacio (ej: "15 895 327" o "50 000") -> concatenar
    const esAgrupacionMiles =
      tokens[0].length <= 3 &&
      tokens.slice(1).every((t) => t.length === 3);

    if (esAgrupacionMiles) {
      return tokens.join('');
    }

    // Caso B: bloques jerárquicos ya multiplicados (ej: "15000000 895000 327") -> sumar
    return `${nums.reduce((acc, n) => acc + n, 0)}`;
  });

  // 7. Extraer monto + concepto opcional
  const match = text.match(/^(\d+)(?:\s+(?:de\s+)?(.+))?$/);
  if (!match) return null;

  const monto = Number(match[1]);
  if (!monto || monto <= 0) return null;

  const rawDesc = (match[2] || '').trim();
  const descripcion = rawDesc
    ? rawDesc.charAt(0).toUpperCase() + rawDesc.slice(1)
    : defaultLabel;

  return { monto, descripcion };
}

export function parseMultipleExpenses(input, { fecha, fechaISO }) {
  const parts = (input || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const gastos = [];
  let total = 0;

  for (const part of parts) {
    const parsed = parseExpenseText(part);
    if (parsed) {
      gastos.push({
        id: Date.now() + Math.random(),
        tipo: 'gasto',
        descripcion: parsed.descripcion,
        monto: parsed.monto,
        fecha,
        fechaISO,
      });
      total += parsed.monto;
    }
  }

  return { gastos, total };
}