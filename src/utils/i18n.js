import { formatWeek } from './dates'

// key: [English, Hindi]. {name} placeholders are filled from params.
const STRINGS = {
  // Navigation
  home: ['Home', 'होम'], jobOffers: ['Job offers', 'नौकरी के ऑफ़र'], offers: ['Offers', 'ऑफ़र'], attendance: ['Attendance', 'हाज़िरी'], days: ['Days', 'हाज़िरी'],
  earningsNav: ['Earnings', 'कमाई'], pay: ['Pay', 'कमाई'], help: ['Help', 'मदद'], profile: ['Profile', 'प्रोफ़ाइल'], notifications: ['Notifications', 'सूचनाएँ'],
  // Home
  goodMorning: ['Good morning', 'सुप्रभात'], goodAfternoon: ['Good afternoon', 'नमस्ते'], goodEvening: ['Good evening', 'शुभ संध्या'],
  todaysAssignment: ['Today’s assignment', 'आज का काम'], checkIn: ['Check in', 'चेक-इन करें'], checkOut: ['Check out', 'चेक-आउट करें'],
  checkInNow: ['Check in now', 'अभी चेक-इन करें'], checkOutNow: ['Check out now', 'अभी चेक-आउट करें'], checkedInAt: ['Checked in at {time}', '{time} बजे चेक-इन हुआ'],
  checkedOutAt: ['Checked out at {time}', '{time} बजे चेक-आउट हुआ'], shiftDone: ['Shift done: {from} to {to}', 'शिफ़्ट पूरी: {from} से {to}'], markedAbsent: ['Marked absent today', 'आज अनुपस्थित दर्ज है'],
  startsOn: ['Starts on {date}', '{date} से शुरू'], noAssignment: ['No assignment right now', 'अभी कोई काम नहीं है'], noAssignmentHelp: ['Accept a job offer to get started.', 'शुरू करने के लिए कोई ऑफ़र स्वीकार करें।'],
  seeOffers: ['See job offers', 'ऑफ़र देखें'], offersWaiting: ['{n} job offers waiting for you', 'आपके लिए {n} ऑफ़र हैं'], offerWaiting: ['1 job offer waiting for you', 'आपके लिए 1 ऑफ़र है'], view: ['View', 'देखें'],
  thisWeek: ['This week’s earnings', 'इस हफ़्ते की कमाई'], ofTarget: ['of {amount} weekly target', '{amount} साप्ताहिक लक्ष्य में से'], daysRecorded: ['{n} days recorded, before deductions', '{n} दिन दर्ज, कटौती से पहले'],
  approved: ['Approved', 'स्वीकृत'], awaiting: ['Awaiting approval', 'मंज़ूरी बाकी'], viewPayslips: ['View payslips', 'पेस्लिप देखें'], siteMap: ['Site map', 'साइट का नक्शा'],
  howMuch: ['How much of the shift did you work?', 'आपने कितनी शिफ़्ट की?'], fullShift: ['Full shift', 'पूरी शिफ़्ट'], halfShift: ['Half day', 'आधा दिन'], fullOvertime: ['Full shift and overtime', 'पूरी शिफ़्ट और ओवरटाइम'],
  oneDay: ['Counts as 1 day', '1 दिन गिना जाएगा'], halfDay: ['Counts as 0.5 day', '0.5 दिन गिना जाएगा'], extraHours: ['Extra hours', 'अतिरिक्त घंटे'],
  // Check-in
  location: ['Location', 'जगह'], simulatedGps: ['Location (simulated GPS)', 'जगह (नकली GPS)'], insideSite: ['Inside site', 'साइट के अंदर'], outsideSite: ['Outside site', 'साइट के बाहर'],
  outsideNote: ['You can still check in, but it will be flagged for review.', 'आप चेक-इन कर सकते हैं, पर इसकी जाँच होगी।'], selfie: ['Selfie', 'सेल्फ़ी'], takeSelfie: ['Take selfie', 'सेल्फ़ी लें'], retakeSelfie: ['Retake selfie', 'फिर से लें'],
  samplePhoto: ['Use a sample photo', 'नमूना फ़ोटो लें'], selfieFirst: ['Take a selfie to continue.', 'आगे बढ़ने के लिए सेल्फ़ी लें।'], youAreIn: ['You are checked in', 'आपका चेक-इन हो गया'], backHome: ['Back to home', 'होम पर जाएँ'],
  outsideDone: ['You were outside the site, so this check-in is flagged for review.', 'आप साइट के बाहर थे, इसलिए इस चेक-इन की जाँच होगी।'],
  noCheckIn: ['Check-in is not available', 'अभी चेक-इन नहीं हो सकता'], noCheckInHelp: ['You have no assignment to start, or today is already recorded.', 'कोई काम शुरू करने को नहीं है, या आज की हाज़िरी दर्ज है।'],
  // Offers
  perDay: ['per day', 'प्रति दिन'], distance: ['Distance', 'दूरी'], kmAway: ['{n} km away', '{n} किमी दूर'], shift: ['Shift', 'शिफ़्ट'], dates: ['Dates', 'तारीख़ें'], accept: ['Accept', 'स्वीकार करें'], decline: ['Decline', 'मना करें'],
  swipeHint: ['Swipe right to accept, left to decline, or use the buttons.', 'स्वीकार के लिए दाएँ, मना के लिए बाएँ स्वाइप करें, या बटन दबाएँ।'], noOffers: ['No offers yet', 'अभी कोई ऑफ़र नहीं'], noOffersHelp: ['Keep your skills and city up to date and we will match you to jobs nearby.', 'अपना हुनर और शहर सही रखें, हम पास के काम ढूँढेंगे।'],
  updateProfile: ['Update profile', 'प्रोफ़ाइल बदलें'], switchTitle: ['Switch assignment?', 'काम बदलें?'], switchText: ['Accepting ends your current job, {title}, today.', 'स्वीकार करने पर आपका मौजूदा काम, {title}, आज ख़त्म होगा।'], switchOk: ['Accept and switch', 'स्वीकार करें'],
  declineTitle: ['Decline this offer?', 'यह ऑफ़र मना करें?'], declineText: ['The job will be offered to someone else.', 'यह काम किसी और को दिया जाएगा।'], cancel: ['Cancel', 'रद्द करें'], assignedTo: ['You are assigned to {title}', 'आपको काम मिला: {title}'], offerDeclined: ['Offer declined', 'ऑफ़र मना किया'],
  // Attendance
  attendanceHistory: ['Attendance history', 'हाज़िरी का इतिहास'], dayByDay: ['Day by day', 'दिन के अनुसार'], tapDay: ['Tap a coloured day for details.', 'जानकारी के लिए रंगीन दिन दबाएँ।'], noAttendance: ['No attendance this month', 'इस महीने हाज़िरी नहीं है'], noAttendanceHelp: ['Days you check in will show here.', 'चेक-इन वाले दिन यहाँ दिखेंगे।'], attendanceDetails: ['Attendance details', 'हाज़िरी की जानकारी'],
  // Earnings
  earningsTitle: ['Earnings and payslips', 'कमाई और पेस्लिप'], paidSoFar: ['Paid so far', 'अब तक मिला'], toBePaid: ['To be paid', 'मिलना बाकी'], weeklyPayslips: ['Weekly payslips', 'साप्ताहिक पेस्लिप'], payslip: ['Payslip', 'पेस्लिप'], downloadPdf: ['Download PDF', 'PDF डाउनलोड करें'],
  gross: ['gross {amount}', 'कुल {amount}'], nDays: ['{n} days', '{n} दिन'], noPayslips: ['No payslips yet', 'अभी कोई पेस्लिप नहीं'], noPayslipsHelp: ['Your first payslip appears here once your attendance is approved.', 'हाज़िरी मंज़ूर होने पर पहली पेस्लिप यहाँ दिखेगी।'],
  bankAccount: ['Bank account', 'बैंक खाता'], paidOn: ['Paid on', 'भुगतान की तारीख़'], daysWorked: ['Days worked', 'काम के दिन'], esiNumber: ['ESI number', 'ESI नंबर'], overtimeHrs: ['OT hours', 'ओवरटाइम घंटे'], earnings: ['Earnings', 'कमाई'], basic: ['Basic', 'मूल वेतन'], hra: ['HRA', 'मकान भत्ता (HRA)'], allowances: ['Allowances', 'भत्ते'], overtime: ['Overtime', 'ओवरटाइम'],
  grossPay: ['Gross pay', 'कुल वेतन'], deductions: ['Deductions', 'कटौती'], professionalTax: ['Professional tax', 'प्रोफ़ेशनल टैक्स'], totalDeductions: ['Total deductions', 'कुल कटौती'], netPay: ['Net pay', 'हाथ में वेतन'],
  // Profile
  availableForWork: ['Available for work', 'काम के लिए उपलब्ध'], busyNote: ['Busy while you are on an assignment', 'काम पर रहते हुए आप व्यस्त हैं'], canReceive: ['You can receive job offers', 'आपको ऑफ़र मिल सकते हैं'], notMatched: ['You will not be matched to jobs', 'आपको काम नहीं दिखाए जाएँगे'],
  nowAvailable: ['You are now available for work', 'अब आप काम के लिए उपलब्ध हैं'], nowBusy: ['You are now marked busy', 'अब आप व्यस्त हैं'], editDetails: ['Edit details', 'जानकारी बदलें'], fullName: ['Full name', 'पूरा नाम'], nameHelp: ['As printed on your Aadhaar card', 'जैसा आधार कार्ड पर है'], city: ['City', 'शहर'], skills: ['Skills', 'हुनर'],
  primarySkill: ['Primary skill: {skill} (the first one you select)', 'मुख्य हुनर: {skill} (जो पहले चुनें)'], pickSkill: ['Select your main skill first.', 'पहले अपना मुख्य हुनर चुनें।'], saveProfile: ['Save profile', 'प्रोफ़ाइल सेव करें'], profileSaved: ['Profile saved', 'प्रोफ़ाइल सेव हो गई'], documents: ['Documents', 'दस्तावेज़'], upload: ['Upload', 'अपलोड'], replace: ['Replace', 'बदलें'],
  notUploaded: ['Not uploaded yet', 'अभी अपलोड नहीं'], uploaded: ['{type} uploaded', '{type} अपलोड हुआ'], fileNote: ['Demo only: files stay on your device. Just the file name is saved.', 'सिर्फ़ डेमो: फ़ाइल आपके फ़ोन में ही रहती है, केवल नाम सेव होता है।'], language: ['Language', 'भाषा'], languageHelp: ['Changes the language of the worker app', 'ऐप की भाषा बदलें'], workBank: ['Work and bank', 'काम और बैंक'], experience: ['Experience', 'अनुभव'], years: ['{n} years', '{n} साल'], rating: ['Rating', 'रेटिंग'], bank: ['Bank', 'बैंक'],
  // Help
  helpText: ['Find quick answers, or tell us what went wrong.', 'जवाब पाएँ, या हमें समस्या बताएँ।'], faqs: ['Common questions', 'आम सवाल'], raiseIssue: ['Raise an issue', 'समस्या बताएँ'], issueType: ['Issue type', 'समस्या का प्रकार'], selectType: ['Select a type', 'प्रकार चुनें'], subject: ['Subject', 'विषय'], subjectHint: ['For example: Overtime missing for Saturday', 'जैसे: शनिवार का ओवरटाइम नहीं जुड़ा'],
  description: ['Description', 'विवरण'], descriptionHint: ['Add the date and site if you can. It helps us reply faster.', 'हो सके तो तारीख़ और साइट लिखें। जवाब जल्दी मिलेगा।'], sendIssue: ['Send issue', 'भेजें'], issueSent: ['Your issue has been sent', 'आपकी समस्या भेज दी गई'], pastIssues: ['Your past issues', 'आपकी पिछली समस्याएँ'], noIssues: ['No issues raised', 'कोई समस्या दर्ज नहीं'], noIssuesHelp: ['Anything you report will be listed here with its status.', 'आपकी बताई समस्या और उसकी स्थिति यहाँ दिखेगी।'], reply: ['Reply', 'जवाब'],
  faq1q: ['When will I be paid?', 'पैसे कब मिलेंगे?'], faq1a: ['Weekly. Once your attendance is approved, the payout is released and a payslip appears under Earnings.', 'हर हफ़्ते। हाज़िरी मंज़ूर होने पर भुगतान होता है और पेस्लिप "कमाई" में दिखती है।'],
  faq2q: ['Why is my check-in flagged?', 'मेरे चेक-इन की जाँच क्यों हो रही है?'], faq2a: ['Your phone was outside the site boundary. Your supervisor will review it; you do not lose the day automatically.', 'आपका फ़ोन साइट की सीमा के बाहर था। सुपरवाइज़र जाँच करेंगे; आपका दिन अपने आप नहीं कटता।'],
  faq3q: ['How is overtime paid?', 'ओवरटाइम कैसे मिलता है?'], faq3a: ['Hours above 8 in a day are paid at 1.5 times your hourly rate.', 'दिन में 8 घंटे से ज़्यादा काम पर 1.5 गुना प्रति घंटा दर मिलती है।'],
  faq4q: ['What are PF and ESI?', 'PF और ESI क्या है?'], faq4a: ['PF is your retirement saving and ESI is health cover. Both are small deductions shown on your payslip.', 'PF आपकी बचत है और ESI स्वास्थ्य बीमा। दोनों की छोटी कटौती पेस्लिप में दिखती है।'],
  // Notifications
  noNotifications: ['You are all caught up', 'कोई नई सूचना नहीं'], noNotificationsHelp: ['New offers, payslips and replies will show here.', 'नए ऑफ़र, पेस्लिप और जवाब यहाँ दिखेंगे।'], markAllRead: ['Mark all as read', 'सभी पढ़ी हुई मानें'], viewAll: ['View all', 'सभी देखें'],
  payslipReady: ['Your payslip for {period} is ready', 'आपकी {period} की पेस्लिप तैयार है'], newOffer: ['New job offer: {title}', 'नया ऑफ़र: {title}'], issueResolved: ['Your issue was resolved: {subject}', 'आपकी समस्या हल हुई: {subject}'], assigned: ['You are assigned to {title}', 'आपको काम मिला: {title}'], kycApproved: ['Your KYC is approved. You can now accept jobs.', 'आपका KYC मंज़ूर हुआ। अब आप काम ले सकते हैं।'], kycRejected: ['Your KYC was rejected. Please upload new documents.', 'आपका KYC अस्वीकार हुआ। कृपया नए दस्तावेज़ अपलोड करें।'],
  // Details
  whatYouDo: ['What you will do', 'आपका काम'], carry: ['Bring with you', 'साथ लाएँ'], supervisor: ['Site contact', 'साइट संपर्क'], callSite: ['Call', 'कॉल करें'],
  yourRecord: ['Your record', 'आपका रिकॉर्ड'], last4Weeks: ['Last 4 weeks', 'पिछले 4 हफ़्ते'], onTime: ['On time', 'समय पर'], insideRate: ['Inside site', 'साइट के अंदर'],
  daysWorked: ['Days worked', 'काम के दिन'], hoursWorked: ['Hours', 'घंटे'], overtimeHrs: ['Overtime hours', 'ओवरटाइम घंटे'], grossEarned: ['Gross pay', 'कुल वेतन'],
  weekEstimate: ['Estimate for a 6-day week', '6 दिन के हफ़्ते का अनुमान'], takeHome: ['Take home', 'हाथ में'], deductionsLabel: ['PF, ESI and tax', 'PF, ESI और टैक्स'],
  netByWeek: ['Net pay by week', 'हर हफ़्ते की नेट कमाई'], bestWeek: ['Best week', 'सबसे अच्छा हफ़्ता'], averageWeek: ['Average week', 'औसत हफ़्ता'], savedPf: ['PF saved', 'PF बचत'],
  idCard: ['Worker ID card', 'कर्मचारी पहचान पत्र'], memberSince: ['Member since', 'सदस्यता'], workerId: ['Worker ID', 'कर्मचारी ID'], skill: ['Skill', 'हुनर'], showAtGate: ['Show this card at the site gate.', 'साइट के गेट पर यह कार्ड दिखाएँ।'],
  // Statuses
  Present: ['Present', 'उपस्थित'], 'Half-day': ['Half-day', 'आधा दिन'], Absent: ['Absent', 'अनुपस्थित'], Pending: ['Pending', 'बाकी'], Paid: ['Paid', 'भुगतान हुआ'], Approved: ['Approved', 'स्वीकृत'], Disputed: ['Disputed', 'विवादित'], Verified: ['Verified', 'सत्यापित'], Rejected: ['Rejected', 'अस्वीकृत'], Expired: ['Expired', 'समाप्त'], Accepted: ['Accepted', 'स्वीकार किया'], Declined: ['Declined', 'मना किया'], 'Position filled': ['Position filled', 'जगह भर गई'], Open: ['Open', 'दर्ज'], 'In Progress': ['In Progress', 'काम जारी'], Resolved: ['Resolved', 'हल हुआ'], 'On shift': ['On shift', 'शिफ़्ट पर'], Upcoming: ['Upcoming', 'आने वाला'],
}

export function translate(language, key, params = {}) {
  const entry = STRINGS[key]
  const text = entry ? entry[language === 'hi' ? 1 : 0] : key
  return text.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? '')
}

export const STRING_COUNT = Object.keys(STRINGS).length

/** Text of a stored notification in the reader's language. */
export function notificationText(t, { kind, params }) {
  if (kind === 'text') return params.text
  return t(kind, params.week ? { period: formatWeek(params.week) } : params)
}
