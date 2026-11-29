import { CellData, CellFormat } from '../types/office';

// Convert 0 -> 'A', 1 -> 'B', 25 -> 'Z', 26 -> 'AA'
export function colIndexToLetter(index: number): string {
  let letter = '';
  let temp = index;
  while (temp >= 0) {
    letter = String.fromCharCode((temp % 26) + 65) + letter;
    temp = Math.floor(temp / 26) - 1;
  }
  return letter;
}

// Convert 'A' -> 0, 'B' -> 1, 'AA' -> 26
export function letterToColIndex(letter: string): number {
  let index = 0;
  const upper = letter.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    index = index * 26 + (upper.charCodeAt(i) - 64);
  }
  return index - 1;
}

export function parseCellId(cellId: string): { col: string; row: number; colIndex: number } | null {
  const match = cellId.toUpperCase().match(/^([A-Z]+)([0-9]+)$/);
  if (!match) return null;
  const col = match[1];
  const row = parseInt(match[2], 10);
  return { col, row, colIndex: letterToColIndex(col) };
}

// Resolve range e.g. "A1:B3" -> ['A1', 'A2', 'A3', 'B1', 'B2', 'B3']
export function expandRange(rangeStr: string): string[] {
  const parts = rangeStr.split(':');
  if (parts.length !== 2) return [rangeStr.trim()];
  const start = parseCellId(parts[0].trim());
  const end = parseCellId(parts[1].trim());
  if (!start || !end) return [];

  const minCol = Math.min(start.colIndex, end.colIndex);
  const maxCol = Math.max(start.colIndex, end.colIndex);
  const minRow = Math.min(start.row, end.row);
  const maxRow = Math.max(start.row, end.row);

  const cells: string[] = [];
  for (let c = minCol; c <= maxCol; c++) {
    const colLetter = colIndexToLetter(c);
    for (let r = minRow; r <= maxRow; r++) {
      cells.push(`${colLetter}${r}`);
    }
  }
  return cells;
}

// Get raw numerical value of a cell
function getCellValueAsNumber(cellId: string, cells: Record<string, CellData>, visited = new Set<string>()): number {
  const cell = cells[cellId];
  if (!cell) return 0;
  if (cell.formula) {
    const val = evaluateFormula(cell.formula, cells, visited);
    const n = Number(val);
    return isNaN(n) ? 0 : n;
  }
  if (cell.value === undefined || cell.value === null || cell.value === '') return 0;
  const clean = String(cell.value).replace(/[^0-9.-]/g, '');
  const n = Number(clean);
  return isNaN(n) ? 0 : n;
}

// Safe formula evaluator without eval()
export function evaluateFormula(formula: string, cells: Record<string, CellData>, visited = new Set<string>()): string | number {
  if (!formula.startsWith('=')) {
    return formula;
  }

  const rawExpr = formula.substring(1).trim();

  // Check functions
  const upperExpr = rawExpr.toUpperCase();

  // SUM(range)
  const sumMatch = upperExpr.match(/^SUM\(([^)]+)\)$/);
  if (sumMatch) {
    const rangeCells = expandRange(sumMatch[1]);
    let total = 0;
    for (const id of rangeCells) {
      if (visited.has(id)) continue;
      const nextVisited = new Set(visited).add(id);
      total += getCellValueAsNumber(id, cells, nextVisited);
    }
    return total;
  }

  // AVERAGE(range)
  const avgMatch = upperExpr.match(/^AVERAGE\(([^)]+)\)$/);
  if (avgMatch) {
    const rangeCells = expandRange(avgMatch[1]);
    let total = 0;
    let count = 0;
    for (const id of rangeCells) {
      if (visited.has(id)) continue;
      const nextVisited = new Set(visited).add(id);
      total += getCellValueAsNumber(id, cells, nextVisited);
      count++;
    }
    return count > 0 ? total / count : 0;
  }

  // MIN(range)
  const minMatch = upperExpr.match(/^MIN\(([^)]+)\)$/);
  if (minMatch) {
    const rangeCells = expandRange(minMatch[1]);
    const nums: number[] = [];
    for (const id of rangeCells) {
      if (visited.has(id)) continue;
      nums.push(getCellValueAsNumber(id, cells, new Set(visited).add(id)));
    }
    return nums.length > 0 ? Math.min(...nums) : 0;
  }

  // MAX(range)
  const maxMatch = upperExpr.match(/^MAX\(([^)]+)\)$/);
  if (maxMatch) {
    const rangeCells = expandRange(maxMatch[1]);
    const nums: number[] = [];
    for (const id of rangeCells) {
      if (visited.has(id)) continue;
      nums.push(getCellValueAsNumber(id, cells, new Set(visited).add(id)));
    }
    return nums.length > 0 ? Math.max(...nums) : 0;
  }

  // COUNT(range)
  const countMatch = upperExpr.match(/^COUNT\(([^)]+)\)$/);
  if (countMatch) {
    const rangeCells = expandRange(countMatch[1]);
    let count = 0;
    for (const id of rangeCells) {
      const c = cells[id];
      if (c && c.value !== undefined && c.value !== '') count++;
    }
    return count;
  }

  // IF(condition, trueVal, falseVal)
  const ifMatch = upperExpr.match(/^IF\(([^,]+),([^,]+),([^)]+)\)$/);
  if (ifMatch) {
    const condStr = ifMatch[1].trim();
    const trueVal = ifMatch[2].trim().replace(/^['"]|['"]$/g, '');
    const falseVal = ifMatch[3].trim().replace(/^['"]|['"]$/g, '');

    // Evaluate simple condition like A1>10 or B2="Complete"
    let condResult = false;
    if (condStr.includes('>=')) {
      const [l, r] = condStr.split('>=');
      condResult = evaluateCellOrLiteral(l, cells, visited) >= evaluateCellOrLiteral(r, cells, visited);
    } else if (condStr.includes('<=')) {
      const [l, r] = condStr.split('<=');
      condResult = evaluateCellOrLiteral(l, cells, visited) <= evaluateCellOrLiteral(r, cells, visited);
    } else if (condStr.includes('>')) {
      const [l, r] = condStr.split('>');
      condResult = evaluateCellOrLiteral(l, cells, visited) > evaluateCellOrLiteral(r, cells, visited);
    } else if (condStr.includes('<')) {
      const [l, r] = condStr.split('<');
      condResult = evaluateCellOrLiteral(l, cells, visited) < evaluateCellOrLiteral(r, cells, visited);
    } else if (condStr.includes('=')) {
      const [l, r] = condStr.split('=');
      condResult = String(evaluateCellOrLiteral(l, cells, visited)) === String(evaluateCellOrLiteral(r, cells, visited));
    }
    return condResult ? trueVal : falseVal;
  }

  // Simple arithmetic evaluation (e.g. A1+B1, B2*1.15, A1-B1, A1/C1)
  try {
    const substituted = rawExpr.replace(/([A-Z]+[0-9]+)/gi, (match) => {
      const cellId = match.toUpperCase();
      if (visited.has(cellId)) return '0';
      const val = getCellValueAsNumber(cellId, cells, new Set(visited).add(cellId));
      return String(val);
    });

    // Verify safe math characters only: 0-9 . + - * / ( ) space
    if (!/^[0-9.+\-*/()\s]+$/.test(substituted)) {
      return '#VALUE!';
    }

    // Parse simple expressions safely
    const fn = new Function(`return (${substituted});`);
    const res = fn();
    return typeof res === 'number' && !isNaN(res) ? Math.round(res * 100) / 100 : '#ERROR';
  } catch (_e) {
    return '#ERROR';
  }
}

function evaluateCellOrLiteral(str: string, cells: Record<string, CellData>, visited: Set<string>): any {
  const trimmed = str.trim();
  const parsed = parseCellId(trimmed);
  if (parsed) {
    return getCellValueAsNumber(trimmed.toUpperCase(), cells, visited);
  }
  const cleanNum = Number(trimmed);
  if (!isNaN(cleanNum)) return cleanNum;
  return trimmed.replace(/^['"]|['"]$/g, '');
}

export function formatCellValue(value: string | number | undefined, format?: CellFormat, currency = 'USD'): string {
  if (value === undefined || value === null || value === '') return '';
  const num = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9.-]/g, ''));
  const isNumeric = !isNaN(num) && typeof value !== 'boolean';

  if (!isNumeric) return String(value);

  const currencySymbols: Record<string, string> = {
    USD: '$',
    PKR: '₨ ',
    EUR: '€',
    GBP: '£',
    AED: 'AED ',
    SAR: 'SAR ',
  };
  const sym = currencySymbols[currency] || '$';

  switch (format) {
    case 'currency':
      return `${sym}${num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    case 'percent':
      return `${(num * (num < 1 ? 100 : 1)).toFixed(1)}%`;
    case 'number':
      return num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    case 'text':
    default:
      return String(value);
  }
}

export function exportSheetToCsv(rows: number, cols: number, cells: Record<string, CellData>, currency = 'USD'): string {
  const lines: string[] = [];
  for (let r = 1; r <= rows; r++) {
    const rowValues: string[] = [];
    for (let c = 0; c < cols; c++) {
      const cellId = `${colIndexToLetter(c)}${r}`;
      const cell = cells[cellId];
      let val = '';
      if (cell) {
        if (cell.formula) {
          const evalVal = evaluateFormula(cell.formula, cells);
          val = formatCellValue(evalVal, cell.format, currency);
        } else {
          val = formatCellValue(cell.value, cell.format, currency);
        }
      }
      // Escape commas & quotes
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        val = `"${val.replace(/"/g, '""')}"`;
      }
      rowValues.push(val);
    }
    lines.push(rowValues.join(','));
  }
  return lines.join('\n');
}

export function parseCsvIntoSheet(csvText: string): { rows: number; cols: number; cells: Record<string, CellData> } {
  const lines = csvText.trim().split(/\r?\n/);
  const cells: Record<string, CellData> = {};
  let maxCols = 5;

  lines.forEach((line, rIdx) => {
    const rowNum = rIdx + 1;
    // Simple split preserving quotes
    const regex = /(?:^|,)(?:"([^"]*(?:""[^"]*)*)"|([^,]*))/g;
    let match: RegExpExecArray | null;
    let colIdx = 0;
    while ((match = regex.exec(line)) !== null) {
      if (match.index === regex.lastIndex) regex.lastIndex++;
      const val = (match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2] || '').trim();
      const colLetter = colIndexToLetter(colIdx);
      const cellId = `${colLetter}${rowNum}`;

      const isNum = !isNaN(Number(val)) && val !== '';
      cells[cellId] = {
        value: isNum ? Number(val) : val,
        format: isNum ? 'number' : 'text',
        align: isNum ? 'right' : 'left',
        bold: rowNum === 1,
      };
      colIdx++;
      if (colIdx > maxCols) maxCols = colIdx;
    }
  });

  return {
    rows: Math.max(lines.length + 5, 20),
    cols: Math.max(maxCols, 10),
    cells,
  };
}
