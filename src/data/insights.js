/** Articles on the public site. body: paragraphs, or { heading, list }. */
export const INSIGHTS = [
  {
    slug: 'spot-a-fake-job-offer', topic: 'Safety', minutes: 3, cover: 'shield', title: 'How to spot a fake job offer in two minutes',
    summary: 'Six questions to ask before you share a document or pay a single rupee.',
    body: [
      'Fake recruiters are good at sounding official. They use a real company’s name, send a polished letter and tell you to hurry. A calm two-minute check stops most of them.',
      { heading: 'Ask these six questions', list: ['Is anyone asking me to pay? Registration, training, uniform and “refundable deposit” are the usual labels.', 'Does the email address match the company’s own website?', 'Can they name the site, the shift and the daily pay?', 'Did I get the job without anyone asking about my skills?', 'Am I being rushed to decide today?', 'Are they asking for an OTP, a PIN or a card number?'] },
      'If the answer to any money, PIN or OTP question is yes, stop there. No honest employer needs them.',
      { heading: 'If you have already paid', list: ['Call your bank straight away and ask them to block the transfer.', 'Call the national cybercrime helpline on 1930, or report it at cybercrime.gov.in.', 'Keep screenshots, numbers and payment references. Do not delete the chat.'] },
      'Then tell the company whose name was used. It helps them warn the next person.',
    ],
  },
  {
    slug: 'read-your-payslip', topic: 'Pay', minutes: 4, cover: 'slip', title: 'Your payslip, explained line by line',
    summary: 'What gross pay, PF, ESI and net pay mean, with a worked example.',
    body: [
      'A payslip answers two questions: what did I earn, and what was taken out? Here is how to read one of ours, using a forklift operator who worked six full days at ₹950.',
      { heading: 'What you earned', list: ['Gross pay is everything before deductions: 6 days at ₹950 is ₹5,700.', 'Half of gross pay is called basic pay. That is ₹2,850.', 'The rest is house rent allowance and other allowances.', 'Hours above 8 in a day appear on their own overtime line.'] },
      { heading: 'What was taken out', list: ['Provident fund is 12% of basic pay, so ₹342. It is your own long-term saving.', 'ESI is 0.75% of gross pay, so ₹42.75. It gives you health cover.', 'Professional tax is ₹200 on each payslip in this demo.'] },
      'That leaves ₹5,115.25. This is your net pay, and it should match the amount that reaches your bank account.',
      'Check the days first. If a day is missing, open Help in the worker app and raise it with the date and site. A missing day is much easier to fix in the same week.',
    ],
  },
  {
    slug: 'plan-a-seasonal-crew', topic: 'Hiring', minutes: 4, cover: 'calendar', title: 'Planning a festive-season crew without the panic',
    summary: 'A six-week plan for dispatch and warehouse managers.',
    body: [
      'Every warehouse needs extra hands at the same time of year, which is why the last week before a festival is the hardest time to find them. A short plan, started early, takes most of the stress away.',
      { heading: 'Six weeks to go', list: ['Look at last year’s busiest days and note how many people were really on the floor.', 'Split the need by skill. Ten helpers and two forklift operators is a clearer request than twelve workers.'] },
      { heading: 'Four weeks to go', list: ['Post the requirement with the site, shift and daily rate.', 'Offer a rate inside the usual range for the role. Low offers are filled last.'] },
      { heading: 'Two weeks to go', list: ['Confirm who is coming, and check their attendance record.', 'Plan a one-hour walk of the site covering exits, gear and the person to call.'] },
      'During the rush, approve attendance every day instead of once a week. Small mistakes stay small, and your crew is paid on time. People who are paid on time come back next year.',
    ],
  },
]
