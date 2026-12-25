// Loaded on demand: jsPDF and the font files are only fetched when someone downloads a document.
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import boldUrl from '../assets/fonts/PlusJakartaSans-Bold.ttf?url'
import regularUrl from '../assets/fonts/PlusJakartaSans-Regular.ttf?url'
import { ISSUER } from '../data/constants'
import { addDays, formatDate, formatMonth, formatWeek, todayISO } from './dates'
import { formatINR2, maskAccount } from './format'
import { amountInWords } from './words'

const TEAL = [13, 59, 59]
const AMBER = [245, 179, 36]
const INK = [22, 34, 34]
const MUTED = [95, 111, 111]
const LINE = [214, 224, 223]
const SOFT = [238, 244, 243]
const MARGIN = 16
const FONT = 'Jakarta'

let fontsPromise
/** The built-in PDF fonts have no rupee sign, so the brand font is embedded. */
function loadFonts() {
  const toBase64 = async (url) => {
    const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer())
    let binary = ''
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
    return btoa(binary)
  }
  fontsPromise ??= Promise.all([toBase64(regularUrl), toBase64(boldUrl)]).catch((error) => {
    fontsPromise = undefined // allow a retry
    throw error
  })
  return fontsPromise
}

async function newDoc(orientation = 'portrait') {
  const [regular, bold] = await loadFonts()
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation, compress: true })
  doc.addFileToVFS('regular.ttf', regular)
  doc.addFont('regular.ttf', FONT, 'normal')
  doc.addFileToVFS('bold.ttf', bold)
  doc.addFont('bold.ttf', FONT, 'bold')
  doc.setFont(FONT, 'normal')
  return doc
}

function text(doc, value, x, y, { size = 9, bold = false, color = INK, ...options } = {}) {
  doc.setFont(FONT, bold ? 'bold' : 'normal').setFontSize(size).setTextColor(...color)
  doc.text(String(value), x, y, options)
}

/** Wraps for the given size; jsPDF measures with whatever font is currently active. */
function wrap(doc, value, width, size, bold = false) {
  doc.setFont(FONT, bold ? 'bold' : 'normal').setFontSize(size)
  return doc.splitTextToSize(String(value), width)
}

/** Hard-hat mark drawn with vector shapes, matching the app logo. */
function drawLogo(doc, x, y, size) {
  const u = size / 32
  doc.setFillColor(19, 82, 80).roundedRect(x, y, size, size, 7 * u, 7 * u, 'F')
  doc.setFillColor(...AMBER).circle(x + 16 * u, y + 20 * u, 10 * u, 'F')
  doc.setFillColor(19, 82, 80).rect(x + 4 * u, y + 20 * u, 24 * u, 10.5 * u, 'F')
  doc.setFillColor(...AMBER).roundedRect(x + 4 * u, y + 20.5 * u, 24 * u, 3.5 * u, 1.7 * u, 1.7 * u, 'F')
  doc.setFillColor(19, 82, 80).setDrawColor(...AMBER).setLineWidth(1.5 * u)
  doc.roundedRect(x + 14 * u, y + 8 * u, 4 * u, 9 * u, 1.5 * u, 1.5 * u, 'FD')
}

function header(doc, title, subtitle) {
  const width = doc.internal.pageSize.getWidth()
  doc.setFillColor(...TEAL).rect(0, 0, width, 34, 'F')
  doc.setFillColor(...AMBER).rect(0, 34, width, 1.4, 'F')
  drawLogo(doc, MARGIN, 9, 16)
  text(doc, ISSUER.name, MARGIN + 21, 16, { size: 14, bold: true, color: [255, 255, 255] })
  text(doc, wrap(doc, ISSUER.address, 62, 7.5).join('\n'), MARGIN + 21, 21.5, { size: 7.5, color: [200, 217, 215] })
  text(doc, title, width - MARGIN, 17, { size: 16, bold: true, color: [255, 255, 255], align: 'right' })
  text(doc, subtitle, width - MARGIN, 23.5, { size: 9, color: [200, 217, 215], align: 'right' })
}

function footer(doc, note) {
  const width = doc.internal.pageSize.getWidth()
  const y = doc.internal.pageSize.getHeight() - 14
  doc.setDrawColor(...LINE).setLineWidth(0.2).line(MARGIN, y - 5, width - MARGIN, y - 5)
  text(doc, note, width / 2, y, { size: 8, color: MUTED, align: 'center' })
  text(doc, 'Demo document with sample data', width / 2, y + 4.5, { size: 7, color: MUTED, align: 'center' })
}

/** Label/value pairs in equal columns; returns the y position below them. */
function details(doc, items, y, columns = 4) {
  const width = (doc.internal.pageSize.getWidth() - MARGIN * 2) / columns
  const rows = Math.ceil(items.length / columns)
  items.forEach(([label, value], i) => {
    const x = MARGIN + (i % columns) * width
    const top = y + Math.floor(i / columns) * 14
    text(doc, label, x, top, { size: 7.5, color: MUTED })
    text(doc, wrap(doc, value, width - 4, 9, true).slice(0, 2).join('\n'), x, top + 4.6, { size: 9, bold: true })
  })
  return y + rows * 14
}

const tableStyle = {
  theme: 'plain',
  styles: { font: FONT, fontSize: 9, textColor: INK, cellPadding: { top: 2.4, bottom: 2.4, left: 3, right: 3 }, lineColor: LINE, lineWidth: { bottom: 0.2 } },
  headStyles: { fillColor: SOFT, textColor: TEAL, fontStyle: 'bold' },
  footStyles: { fillColor: SOFT, textColor: TEAL, fontStyle: 'bold' },
}
const amountColumn = { 1: { halign: 'right' } }
// Table headers ignore columnStyles, so amount headings are aligned here.
const alignRight = (from) => (data) => {
  if (data.section !== 'body' && data.column.index >= from) data.cell.styles.halign = 'right'
}

export async function payslipPdf(slip, worker) {
  const doc = await newDoc()
  const width = doc.internal.pageSize.getWidth()
  header(doc, 'Payslip', formatMonth(slip.weekStart))

  let y = details(doc, [
    ['Pay period', `${formatDate(slip.weekStart)} to ${formatDate(addDays(slip.weekStart, 6))}`],
    ['Payment status', slip.paidDate ? `Paid on ${formatDate(slip.paidDate)}` : 'Pending'],
    ['Payslip number', payslipNumber(slip)],
  ], 46, 3)

  text(doc, 'Employee details', MARGIN, y + 3, { size: 11, bold: true, color: TEAL })
  y = details(doc, [
    ['Name', worker.name], ['Employee ID', worker.id], ['Skill', worker.skills[0]], ['City', worker.city],
    ['Bank account', maskAccount(worker.bankLast4)], ['Bank', worker.bankName], ['UAN', worker.uan], ['ESI number', worker.esiNumber],
  ], y + 10)

  text(doc, 'Attendance summary', MARGIN, y + 3, { size: 11, bold: true, color: TEAL })
  const boxes = [['Days present', slip.present], ['Half days', slip.halfDays], ['Absent', slip.absent], ['Overtime hours', slip.overtimeHours]]
  const boxWidth = (width - MARGIN * 2 - 12) / 4
  boxes.forEach(([label, value], i) => {
    const x = MARGIN + i * (boxWidth + 4)
    doc.setFillColor(...SOFT).roundedRect(x, y + 7, boxWidth, 16, 2, 2, 'F')
    text(doc, value, x + 4, y + 14.5, { size: 13, bold: true, color: TEAL })
    text(doc, label, x + 4, y + 19.5, { size: 7.5, color: MUTED })
  })
  y += 30

  const half = (width - MARGIN * 2 - 6) / 2
  const table = (head, body, foot, left) => {
    autoTable(doc, {
      ...tableStyle, startY: y, tableWidth: half, margin: { left, right: MARGIN }, columnStyles: amountColumn,
      head: [[head, 'Amount']], body, foot: [foot], didParseCell: alignRight(1),
    })
    return doc.lastAutoTable.finalY
  }
  const deductions = [
    [`PF (${slip.pfRate}% of basic)`, formatINR2(slip.pf)],
    [slip.esi ? `ESI (${slip.esiRate}% of gross)` : 'ESI (not applicable)', formatINR2(slip.esi)],
    ['Professional tax', formatINR2(slip.professionalTax)],
    // A blank row keeps both totals level when there is no margin deduction.
    slip.margin ? ['Platform margin', formatINR2(slip.margin)] : [' ', ' '],
  ]
  const leftEnd = table('Earnings', [
    ['Basic', formatINR2(slip.basic)], ['HRA', formatINR2(slip.hra)], ['Allowances', formatINR2(slip.allowances)],
    [`Overtime (${slip.overtimeHours} hrs)`, formatINR2(slip.overtime)],
  ], ['Gross pay', formatINR2(slip.gross)], MARGIN)
  const rightEnd = table('Deductions', deductions, ['Total deductions', formatINR2(slip.deductions)], MARGIN + half + 6)
  y = Math.max(leftEnd, rightEnd) + 8

  doc.setFillColor(...TEAL).roundedRect(MARGIN, y, width - MARGIN * 2, 24, 2.5, 2.5, 'F')
  text(doc, 'Net pay', MARGIN + 6, y + 9, { size: 10, color: [200, 217, 215] })
  text(doc, formatINR2(slip.net), width - MARGIN - 6, y + 11, { size: 18, bold: true, color: [255, 255, 255], align: 'right' })
  text(doc, `Rupees ${amountInWords(slip.net)}`, MARGIN + 6, y + 18, { size: 9, bold: true, color: AMBER })

  footer(doc, 'This is a computer-generated payslip and needs no signature.')
  return doc
}

export const payslipNumber = (slip) => `PS-${slip.workerId}-${slip.weekStart.replaceAll('-', '')}${slip.supplementary ? '-S' : ''}`

export async function invoicePdf(invoice, company) {
  const doc = await newDoc()
  const width = doc.internal.pageSize.getWidth()
  header(doc, 'Tax invoice', invoice.number)
  const y = details(doc, [
    ['Billed to', company.name], ['City', company.city], ['Client GSTIN', company.gst],
    ['Service week', formatWeek(invoice.weekStart)], ['Invoice date', formatDate(invoice.issueDate)],
    invoice.paidDate ? ['Paid on', formatDate(invoice.paidDate)] : ['Due date', formatDate(invoice.dueDate)],
    ['Supplier GSTIN', `${ISSUER.gst} (demo)`], ['Status', invoice.status],
  ], 46, 3)
  autoTable(doc, {
    ...tableStyle, startY: y + 2, margin: { left: MARGIN, right: MARGIN, bottom: 26 },
    head: [['Worker', 'Skill', 'Rate / day', 'Days', 'OT hrs', 'Amount']],
    body: invoice.lines.map((l) => [l.workerName, l.skill, formatINR2(l.rate), l.days, l.overtimeHours, formatINR2(l.amount)]),
    columnStyles: Object.fromEntries([2, 3, 4, 5].map((i) => [i, { halign: 'right' }])), didParseCell: alignRight(2),
  })
  autoTable(doc, {
    ...tableStyle, startY: doc.lastAutoTable.finalY + 6, tableWidth: 84, margin: { left: width - MARGIN - 84, bottom: 26 }, columnStyles: amountColumn,
    body: [
      ['Subtotal (wages)', formatINR2(invoice.subtotal)],
      ...(invoice.margin ? [[`Platform margin (${invoice.marginPct}%)`, formatINR2(invoice.margin)], ['Taxable value', formatINR2(invoice.taxable)]] : []),
      [`GST (${invoice.gstRate}%)`, formatINR2(invoice.gst)],
    ],
    foot: [['Total', formatINR2(invoice.total)]], didParseCell: alignRight(1),
  })
  text(doc, wrap(doc, `Rupees ${amountInWords(invoice.total)}`, width - MARGIN * 2, 9, true).join('\n'), MARGIN, doc.lastAutoTable.finalY + 10, { size: 9, bold: true, color: TEAL })
  footer(doc, 'Not valid for tax purposes.')
  return doc
}

export async function receiptPdf(invoice, company) {
  const doc = await newDoc()
  const width = doc.internal.pageSize.getWidth()
  header(doc, 'Payment receipt', invoice.number)
  const y = details(doc, [
    ['Received from', company.name], ['Paid on', formatDate(invoice.paidDate)], ['Against invoice', invoice.number],
    ['Service week', formatWeek(invoice.weekStart)], ['Method', 'Simulated payment'], ['Receipt number', invoice.number.replace('WFC', 'RCP')],
  ], 46, 3)
  doc.setFillColor(...SOFT).roundedRect(MARGIN, y + 2, width - MARGIN * 2, 24, 2.5, 2.5, 'F')
  text(doc, 'Amount received', MARGIN + 6, y + 11, { color: MUTED })
  text(doc, formatINR2(invoice.total), width - MARGIN - 6, y + 13, { size: 18, bold: true, color: TEAL, align: 'right' })
  text(doc, `Rupees ${amountInWords(invoice.total)}`, MARGIN + 6, y + 20, { size: 8.5, bold: true })
  footer(doc, 'Demo receipt. No money was moved.')
  return doc
}

export async function tablePdf({ title, columns, rows }) {
  const doc = await newDoc(columns.length > 6 ? 'landscape' : 'portrait')
  header(doc, title, formatDate(todayISO()))
  const numeric = columns.map((c) => typeof c.value(rows[0]) === 'number')
  autoTable(doc, {
    ...tableStyle, startY: 42, margin: { left: MARGIN, right: MARGIN, bottom: 24 },
    styles: { ...tableStyle.styles, fontSize: 8 },
    head: [columns.map((c) => c.header)],
    body: rows.map((r) => columns.map((c) => c.value(r) ?? '')),
    didParseCell: (data) => {
      if (numeric[data.column.index]) data.cell.styles.halign = 'right'
    },
    didDrawPage: () => footer(doc, `${ISSUER.name}, ${title}`),
  })
  return doc
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const payslipFileName = (slip, worker) =>
  `payslip-${slug(worker.name) || 'worker'}-${worker.id}-${slip.weekStart}${slip.supplementary ? '-supplementary' : ''}.pdf`

export async function payslipsZip(slips, workerOf) {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  for (const slip of slips) {
    const worker = workerOf(slip)
    zip.file(payslipFileName(slip, worker), (await payslipPdf(slip, worker)).output('arraybuffer'))
  }
  return zip.generateAsync({ type: 'blob' })
}
