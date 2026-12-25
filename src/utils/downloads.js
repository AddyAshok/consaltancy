import { toast } from '../store/useToast'
import { saveBlob } from './exporter'

/** Loads the PDF module on first use, saves the file and reports the outcome. */
async function download(build, message) {
  try {
    const { blob, name } = await build(await import('./pdf'))
    saveBlob(blob, name)
    toast.success(message ?? `${name} downloaded`)
  } catch (error) {
    console.error(error)
    toast.error('The document could not be created. Please try again.')
  }
}

export const downloadPayslip = (slip, worker) =>
  download(async (pdf) => ({ blob: (await pdf.payslipPdf(slip, worker)).output('blob'), name: pdf.payslipFileName(slip, worker) }), 'Payslip downloaded')

export const downloadAllPayslips = (slips, workerOf, weekStart) =>
  download(async (pdf) => ({ blob: await pdf.payslipsZip(slips, workerOf), name: `payslips-${weekStart}.zip` }), `${slips.length} payslips downloaded as a ZIP`)

export const downloadInvoice = (invoice, company) =>
  download(async (pdf) => ({ blob: (await pdf.invoicePdf(invoice, company)).output('blob'), name: `invoice-${invoice.number}.pdf` }))

export const downloadReceipt = (invoice, company) =>
  download(async (pdf) => ({ blob: (await pdf.receiptPdf(invoice, company)).output('blob'), name: `receipt-${invoice.number}.pdf` }))
