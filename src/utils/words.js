const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen',
  'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

const below100 = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim())

/** Whole number in the Indian system (thousand, lakh, crore). */
export function numberToWords(n) {
  if (n === 0) return 'Zero'
  const parts = []
  for (const [size, name] of [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']]) {
    const count = Math.floor(n / size)
    if (count) parts.push(count > 99 ? numberToWords(count) : below100(count), name)
    n %= size
  }
  if (n) parts.push(below100(n))
  return parts.join(' ')
}

/** 18200 becomes "Eighteen Thousand Two Hundred Only"; paise are added when there are any. */
export function amountInWords(amount) {
  const totalPaise = Math.round(amount * 100)
  const paise = totalPaise % 100
  const rupees = numberToWords(Math.floor(totalPaise / 100))
  return `${rupees}${paise ? ` and ${below100(paise)} Paise` : ''} Only`
}
