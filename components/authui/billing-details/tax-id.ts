/** EU VAT number formats by prefix: the pattern, what a person types, the digits after it. */
// Copyright (c) 2026 AuthUI · billing-details 1.0.0 · MIT License · https://authui.pro/license

const FORMATS: Record<
  string,
  {
    pattern: RegExp
    example: string
    country: string
    people: string
    digits?: number
  }
> = {
  AT: { pattern: /^ATU\d{8}$/, example: "ATU 12345678", country: "Austria", people: "Austrian" },
  BE: {
    pattern: /^BE[01]\d{9}$/,
    example: "BE 0123456789",
    country: "Belgium",
    people: "Belgian",
    digits: 10,
  },
  DE: {
    pattern: /^DE\d{9}$/,
    example: "DE 123456789",
    country: "Germany",
    people: "German",
    digits: 9,
  },
  DK: {
    pattern: /^DK\d{8}$/,
    example: "DK 12345678",
    country: "Denmark",
    people: "Danish",
    digits: 8,
  },
  ES: {
    pattern: /^ES[0-9A-Z]\d{7}[0-9A-Z]$/,
    example: "ES X1234567X",
    country: "Spain",
    people: "Spanish",
  },
  FI: {
    pattern: /^FI\d{8}$/,
    example: "FI 12345678",
    country: "Finland",
    people: "Finnish",
    digits: 8,
  },
  FR: {
    pattern: /^FR[0-9A-Z]{2}\d{9}$/,
    example: "FR XX123456789",
    country: "France",
    people: "French",
  },
  IE: {
    pattern: /^IE\d[0-9A-Z+*]\d{5}[A-Z]{1,2}$/,
    example: "IE 1234567X",
    country: "Ireland",
    people: "Irish",
  },
  IT: {
    pattern: /^IT\d{11}$/,
    example: "IT 12345678901",
    country: "Italy",
    people: "Italian",
    digits: 11,
  },
  NL: {
    pattern: /^NL\d{9}B\d{2}$/,
    example: "NL 123456789B01",
    country: "Netherlands",
    people: "Dutch",
  },
  PL: {
    pattern: /^PL\d{10}$/,
    example: "PL 1234567890",
    country: "Poland",
    people: "Polish",
    digits: 10,
  },
  PT: {
    pattern: /^PT\d{9}$/,
    example: "PT 123456789",
    country: "Portugal",
    people: "Portuguese",
    digits: 9,
  },
  SE: {
    pattern: /^SE\d{12}$/,
    example: "SE 123456789012",
    country: "Sweden",
    people: "Swedish",
    digits: 12,
  },
}

/** "de 123 456 789" → "DE123456789". */
export const normalizeTaxId = (text: string) => text.toUpperCase().replace(/[^0-9A-Z+*]/g, "")

/** What the tax ID field says about a value: valid, or why not, and the format of its prefix. */
export function checkTaxId(text: string) {
  const value = normalizeTaxId(text)
  const format = FORMATS[value.slice(0, 2)]
  if (value === "") return { valid: false, empty: true as const }
  if (!format)
    return {
      valid: false,
      message: "Start with the country prefix, like DE or FR.",
    }
  if (format.pattern.test(value)) return { valid: true, format }
  const digits = value.slice(2).replace(/\D/g, "").length
  return {
    valid: false,
    format,
    count:
      format.digits !== undefined
        ? `${String(Math.min(digits, format.digits))} of ${String(format.digits)} digits`
        : undefined,
    message:
      format.digits !== undefined
        ? `${format.people} VAT numbers are ${value.slice(0, 2)} followed by ${String(format.digits)} digits.`
        : `${format.people} VAT numbers look like ${format.example}.`,
  }
}
