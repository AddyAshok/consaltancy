import { ChefHat, Forklift, PackageOpen, ShieldCheck, SprayCan, Zap } from 'lucide-react'

/** What each role involves. Text pairs are [English, Hindi]; rates are typical rupees per day. */
export const SKILL_INFO = {
  Security: {
    icon: ShieldCheck, people: 'Security guards', rate: [700, 800],
    summary: 'Gate control, patrols and visitor checks, day and night.',
    duties: [['Check IDs and log every visitor', 'पहचान पत्र जाँचें और आने वालों का रिकॉर्ड रखें'], ['Patrol the site on a fixed round', 'तय समय पर साइट का चक्कर लगाएँ'], ['Report incidents to the supervisor', 'घटना की जानकारी सुपरवाइज़र को दें']],
    gear: [['Uniform and ID card', 'वर्दी और पहचान पत्र'], ['Torch', 'टॉर्च'], ['Black shoes', 'काले जूते']],
  },
  Housekeeping: {
    icon: SprayCan, people: 'Housekeeping staff', rate: [580, 680],
    summary: 'Offices, wards and common areas kept clean to a checklist.',
    duties: [['Clean floors, desks and washrooms', 'फ़र्श, मेज़ और वॉशरूम साफ़ करें'], ['Follow the hourly checklist', 'हर घंटे की सूची के अनुसार काम करें'], ['Separate and clear waste safely', 'कचरा अलग करके सुरक्षित हटाएँ']],
    gear: [['Gloves', 'दस्ताने'], ['Non-slip shoes', 'न फिसलने वाले जूते'], ['ID card', 'पहचान पत्र']],
  },
  Electrician: {
    icon: Zap, people: 'Electricians', rate: [950, 1200],
    summary: 'Planned maintenance and quick fault repair on the plant floor.',
    duties: [['Inspect panels and wiring', 'पैनल और वायरिंग जाँचें'], ['Fix faults and record the repair', 'ख़राबी ठीक करें और दर्ज करें'], ['Lock and tag power before work', 'काम से पहले बिजली बंद करके टैग लगाएँ']],
    gear: [['Insulated gloves', 'इंसुलेटेड दस्ताने'], ['Safety shoes', 'सेफ़्टी जूते'], ['Tester and tool kit', 'टेस्टर और औज़ार']],
  },
  Helper: {
    icon: PackageOpen, people: 'Helpers', rate: [600, 700],
    summary: 'Loading, sorting and packing support for busy lines and docks.',
    duties: [['Load and unload goods', 'सामान चढ़ाएँ और उतारें'], ['Sort, pack and label boxes', 'डिब्बे छाँटें, पैक करें और लेबल लगाएँ'], ['Keep the work area clear', 'काम की जगह साफ़ रखें']],
    gear: [['Safety shoes', 'सेफ़्टी जूते'], ['Gloves', 'दस्ताने'], ['High-visibility vest', 'चमकीली जैकेट']],
  },
  'Forklift Operator': {
    icon: Forklift, people: 'Forklift operators', rate: [900, 1050],
    summary: 'Pallet movement and stacking at inbound and dispatch docks.',
    duties: [['Check the forklift before each shift', 'हर शिफ़्ट से पहले फ़ोर्कलिफ़्ट जाँचें'], ['Move and stack pallets', 'पैलेट ले जाएँ और रखें'], ['Follow marked lanes and speed limits', 'तय रास्ते और गति सीमा का पालन करें']],
    gear: [['Helmet', 'हेलमेट'], ['Safety shoes', 'सेफ़्टी जूते'], ['Operator licence', 'ऑपरेटर लाइसेंस']],
  },
  Cook: {
    icon: ChefHat, people: 'Cooks', rate: [800, 950],
    summary: 'Canteen meals prepared on time and to hygiene standards.',
    duties: [['Prepare meals to the day’s menu', 'दिन के मेन्यू के अनुसार खाना बनाएँ'], ['Check stock and freshness', 'सामान और ताज़गी जाँचें'], ['Clean the kitchen after service', 'खाने के बाद रसोई साफ़ करें']],
    gear: [['Apron and cap', 'एप्रन और टोपी'], ['Closed shoes', 'बंद जूते'], ['Health card', 'हेल्थ कार्ड']],
  },
}

export const rateRange = (skill) => SKILL_INFO[skill].rate.map((n) => new Intl.NumberFormat('en-IN').format(n)).join(' to ')
