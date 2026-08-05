export interface QuickCalcResult {
  input: string
  output: string
  kind: "math" | "conversion"
}

// ============================================================
// Safe arithmetic expression evaluator
// ============================================================
// Deliberately hand-rolled instead of using eval()/Function() or pulling
// in a full CAS library — this only ever needs to parse a tight grammar
// of numbers, +-*/(), and decimal points, so a small recursive-descent
// parser is both safer and lighter than a general math engine.

function tokenize(expr: string): string[] {
  const tokens = expr.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g)
  return tokens ?? []
}

class ExprParser {
  private tokens: string[]
  private pos = 0

  constructor(tokens: string[]) {
    this.tokens = tokens
  }

  private peek(): string | undefined {
    return this.tokens[this.pos]
  }

  private consume(): string | undefined {
    return this.tokens[this.pos++]
  }

  parse(): number {
    const value = this.parseExpression()
    if (this.pos !== this.tokens.length) throw new Error("Unexpected token")
    return value
  }

  private parseExpression(): number {
    let value = this.parseTerm()
    while (this.peek() === "+" || this.peek() === "-") {
      const op = this.consume()
      const rhs = this.parseTerm()
      value = op === "+" ? value + rhs : value - rhs
    }
    return value
  }

  private parseTerm(): number {
    let value = this.parseFactor()
    while (this.peek() === "*" || this.peek() === "/") {
      const op = this.consume()
      const rhs = this.parseFactor()
      if (op === "/" && rhs === 0) throw new Error("Division by zero")
      value = op === "*" ? value * rhs : value / rhs
    }
    return value
  }

  private parseFactor(): number {
    if (this.peek() === "-") {
      this.consume()
      return -this.parseFactor()
    }
    if (this.peek() === "(") {
      this.consume()
      const value = this.parseExpression()
      if (this.consume() !== ")") throw new Error("Expected closing parenthesis")
      return value
    }
    const token = this.consume()
    if (token === undefined || Number.isNaN(Number(token))) throw new Error("Expected a number")
    return Number(token)
  }
}

/** Returns a formatted result if the input is a valid arithmetic expression, else null. */
function tryEvaluateMath(input: string): QuickCalcResult | null {
  const trimmed = input.trim()
  // Require at least one operator and only safe characters, so plain
  // numbers or unrelated text never get treated as "math".
  if (!/^[\d+\-*/().\s]+$/.test(trimmed)) return null
  if (!/[+\-*/]/.test(trimmed.replace(/^-/, ""))) return null

  try {
    const tokens = tokenize(trimmed)
    if (tokens.length === 0) return null
    const result = new ExprParser(tokens).parse()
    if (!Number.isFinite(result)) return null

    const formatted = Number.isInteger(result)
      ? result.toLocaleString()
      : parseFloat(result.toFixed(6)).toLocaleString(undefined, { maximumFractionDigits: 6 })

    return { input: trimmed, output: formatted, kind: "math" }
  } catch {
    return null
  }
}

// ============================================================
// Unit & currency conversion
// ============================================================

const CURRENCY_RATES: Record<string, number> = {
  usd: 1,
  eur: 0.92,
  gbp: 0.79,
  jpy: 149.5,
  cad: 1.36,
  aud: 1.51,
  inr: 83.1,
}

const LENGTH_TO_METERS: Record<string, number> = {
  m: 1,
  meters: 1,
  meter: 1,
  km: 1000,
  cm: 0.01,
  mm: 0.001,
  mi: 1609.34,
  miles: 1609.34,
  mile: 1609.34,
  ft: 0.3048,
  feet: 0.3048,
  foot: 0.3048,
  in: 0.0254,
  inches: 0.0254,
  inch: 0.0254,
  yd: 0.9144,
  yards: 0.9144,
}

const WEIGHT_TO_GRAMS: Record<string, number> = {
  g: 1,
  grams: 1,
  gram: 1,
  kg: 1000,
  kilograms: 1000,
  lb: 453.592,
  lbs: 453.592,
  pounds: 453.592,
  pound: 453.592,
  oz: 28.3495,
  ounces: 28.3495,
  ounce: 28.3495,
}

const CONVERSION_PATTERN = /^([\d.,]+)\s*([a-zA-Z]+)\s+(?:to|in)\s+([a-zA-Z]+)$/i

function tryEvaluateConversion(input: string): QuickCalcResult | null {
  const match = input.trim().match(CONVERSION_PATTERN)
  if (!match) return null

  const amount = parseFloat(match[1].replace(/,/g, ""))
  const fromUnit = match[2].toLowerCase()
  const toUnit = match[3].toLowerCase()
  if (Number.isNaN(amount)) return null

  // Currency conversion
  if (fromUnit in CURRENCY_RATES && toUnit in CURRENCY_RATES) {
    const usdValue = amount / CURRENCY_RATES[fromUnit]
    const result = usdValue * CURRENCY_RATES[toUnit]
    return {
      input: input.trim(),
      output: `${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${toUnit.toUpperCase()}`,
      kind: "conversion",
    }
  }

  // Length conversion
  if (fromUnit in LENGTH_TO_METERS && toUnit in LENGTH_TO_METERS) {
    const meters = amount * LENGTH_TO_METERS[fromUnit]
    const result = meters / LENGTH_TO_METERS[toUnit]
    return {
      input: input.trim(),
      output: `${result.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${toUnit}`,
      kind: "conversion",
    }
  }

  // Weight conversion
  if (fromUnit in WEIGHT_TO_GRAMS && toUnit in WEIGHT_TO_GRAMS) {
    const grams = amount * WEIGHT_TO_GRAMS[fromUnit]
    const result = grams / WEIGHT_TO_GRAMS[toUnit]
    return {
      input: input.trim(),
      output: `${result.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${toUnit}`,
      kind: "conversion",
    }
  }

  return null
}

/**
 * Attempts to interpret a command palette query as a quick calculation:
 * either a plain arithmetic expression ("42 * 3.5") or a unit/currency
 * conversion ("50 usd to eur", "10 km to miles"). Returns null if the
 * input doesn't match either pattern, so normal search/actions proceed.
 */
export function tryQuickCalc(input: string): QuickCalcResult | null {
  if (!input.trim()) return null
  return tryEvaluateConversion(input) ?? tryEvaluateMath(input)
}
