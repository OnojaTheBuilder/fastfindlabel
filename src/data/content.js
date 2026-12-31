// All site text lives here. Edit the text between the quotes.
const EMAIL = "info@fastfindlabel.com";
export const C = {
  brand: "Fast Find Label",
  // Lead-in statement at the very top of the home page (Bob's wording; source: Allstate Protection Plans survey, 2023 data, published March 2024).
  lead: "Surveys from insurers like Allstate Protection Plans have found that roughly 8% of U.S. smartphone owners permanently lose a phone in a given year.",
  tagline: "Your Phone's way Home",
  // New Year greeting at the top of the home page. It hides itself after "until".
  festive: { until: "2027-01-15", title: "Happy New Year 2027!", text: "Wishing you a safe and joyful year. May everything you love find its way home.", cta: "Get My Labels" },
  // Search result description (keep under about 155 characters).
  seoDescription: "Phone return labels with the number of someone you trust, so whoever finds your lost phone has a number to call. Waterproof, no app. From $10, USA.",
  intro: [
    "An adhesive label with the phone number of someone you trust, a relative or close friend, <strong>NOT</strong> the number of the lost phone.",
    "The label can be placed on the back of your phone or on the phone case. It is thermal printed, smear proof and waterproof.",
    "A Fast Find Label could also be used for car & house keys, wallets, purses, pet collars, golf clubs, glasses & sunglasses, chargers, various electronics, umbrellas, luggage, passports, headphones, bags and anything else that could be subject to a state of being lost or missing."
  ],
  images: [
    { src: "/images/phone-back.jpg", alt: "Phone back with a Fast Find Label sticker near the bottom", w: 491, h: 900 },
    { src: "/images/phone-case.jpg", alt: "Wallet phone case with a Fast Find Label sticker inside the flap", w: 634, h: 854 }
  ],
  get: "Get My Labels",
  shipNote: "(Shipping To USA only.)",
  delivery: "Please allow 5 to 7 days for delivery.",
  // Short privacy promise shown under the delivery line. Bob asked for 2 to 3 short sentences.
  trust: "Your privacy is guaranteed! The phone number you give us is used only to print your label. We never call, text, sell or share it.",
  give: "🎗️ $1 from every order is donated to children's cancer research.",
  // Prices are before shipping. Confirm the 4 and 6 label prices with Bob.
  price: [{ q: 2, p: 10 }, { q: 4, p: 18 }, { q: 6, p: 25 }, { q: 12, p: 40, free: true }, { q: 20, p: 60, free: true }],
  freeShip: "free shipping",
  shipping: 3,
  // Nursing homes and senior care facilities: no shipping charge, facility name required.
  facility: {
    link: "If you are in a Nursing Home or Senior Care Facility, click here",
    back: "Not in a care facility? Click here",
    note: "No shipping charge for Nursing Homes and Senior Care Facilities. Please enter the facility's name and address.",
    name: "Facility name",
    apt: "Room/Apt (optional)",
    noShip: "no shipping"
  },
  form: {
    choose: "Choose your labels",
    tel: "Phone number to print on the label.",
    telHint: "10-digit US number of a relative or friend, <strong>NOT</strong> the number of the phone being labeled.",
    telLook: "Your label will look <strong>exactly</strong> like those in the images, except the 555 number will be the phone number submitted on the order form.",
    lookImg: { src: "/images/label-sample.png?v=2", alt: "Sample label: if found, call 555-555-5555, info@fastfindlabel.com, © 2026 RFR FastFindLabel", w: 511, h: 173 },
    name: "Your name", email: "Your email", street: "Street address", apt: "Apt/Suite (optional)",
    city: "City", state: "State", zip: "ZIP",
    total: "Order total", pay: "Pay with PayPal",
    thanks: "Thank you, {name}! Your order for {q} labels is paid. Number to print: {tel}. Total: ${total}. PayPal will email your receipt.",
    notOpen: "Checkout opens very soon. Nothing was charged and no order was placed. Questions? Email {email}.",
    payError: "The payment did not go through. Nothing was charged. Please try again.",
    cancelled: "Payment cancelled. Nothing was charged."
  },
  // Pillbox medication labels page (/pillbox/). Prices: up to 10 labels / 11 to 20 labels, free shipping.
  // Custom label pages share one order system. each = price per label, min = fewest labels per order,
  // max = most different labels, copiesMax = most copies of one label. Free shipping.
  pill: {
    path: "/pillbox/",
    link: "Need pillbox medication labels? Click here",
    eyebrow: "New from Fast Find Label",
    title: "Pillbox Medication Labels",
    tag: "Pillbox", what: "pillbox labels",
    intro: "Clear, printed labels for your pill box. One label for each medication, with the name, dosage, how often and instructions.",
    each: 3, min: 6, max: 20, copiesMax: 20,
    tiles: [["Per label", "$3"], ["Minimum", "6 labels"]],
    // Each line of the label. prefix = how the line starts on the printed label (Bob's format).
    fields: [
      { k: "name", label: "Medication / drug", ph: "e.g. Lisinopril", len: 24, prefix: "medn/drug:", req: true },
      { k: "dose", label: "Dosage", ph: "e.g. 50 mg", len: 12, prefix: "dosage:", half: true },
      { k: "freq", label: "Frequency", ph: "e.g. 1x daily", len: 16, prefix: "frequency:", half: true },
      { k: "instr", label: "Instructions", ph: "e.g. take early am with food", len: 28, prefix: "instrns:" }
    ],
    sample: { src: "/images/pill-sample.png", alt: "Example pillbox label: medn/drug: xyz drug, dosage: 50 mg, frequency: 1x daily, instrns: take early am with food", w: 511, h: 173, cap: "Example label. Yours will show the details you type below." },
    steps: ["Type each medication below", "Pay securely with PayPal", "Your labels are printed and mailed to you"],
    privacy: "Your privacy is guaranteed! The medication details you enter are used only to print your labels. We never share them."
  },
  gen: {
    path: "/labels/",
    link: "Need labels for anything else? Click here",
    eyebrow: "New from Fast Find Label",
    title: "General Labels",
    tag: "General", what: "general labels",
    intro: "Labels for anything you need to name, sort or find: tools, supplies, office, computer rooms, workshops, crafts, hobbies, household and more. Up to 3 lines, 24 characters per line.",
    each: 3, min: 10, max: 30, copiesMax: 50,
    tiles: [["Per label", "$3"], ["Minimum", "10 labels"]],
    fields: [
      { k: "l1", label: "Line 1", ph: "e.g. GARAGE TOOLS", len: 24, req: true },
      { k: "l2", label: "Line 2 (optional)", ph: "e.g. Drill bits", len: 24 },
      { k: "l3", label: "Line 3 (optional)", ph: "e.g. Shelf B", len: 24 }
    ],
    steps: ["Type each label below", "Pay securely with PayPal", "Your labels are printed and mailed to you"],
    privacy: "Your privacy is guaranteed! What you type is used only to print your labels. We never share it."
  },
  // Words shared by the custom label pages.
  custom: {
    free: "Free shipping",
    formTitle: "Your labels",
    lab: "Label {n}", add: "+ Add a different label", remove: "Remove",
    copies: "How many of this label?",
    count: "{n} labels", left: "{n} more different labels can be added",
    short: "Minimum {min} labels. Add {n} more (or more copies) to order.",
    shipTitle: "Where should we mail them?",
    back: "← Back to phone labels",
    thanks: "Thank you, {name}! Your order for {q} {what} is paid. Total: ${total}. PayPal will email your receipt."
  },
  // The map that opens from the tagline. x and y are positions on a 300 x 180 map.
  map: {
    title: "Your Phone's way Home",
    back: "Back", next: "Next", close: "Close",
    stops: [
      { name: "Coffee shop", x: 42, y: 140, tip: "Left on the table? Whoever finds it sees a phone number to call to arrange its return." },
      { name: "Grocery store", x: 85, y: 60, tip: "Dropped in a cart? The finder sees a phone number to call to arrange its return." },
      { name: "Gym", x: 140, y: 130, tip: "Forgot it on a bench? Staff can call the number on the label to arrange its return." },
      { name: "Laundromat", x: 190, y: 45, tip: "Phone left on a chair or sorting table? The finder calls the number on the label to arrange its return." },
      { name: "Park", x: 235, y: 125, tip: "Slipped out of a pocket? Your trusted person gets the call to arrange its return." },
      { name: "Home", x: 275, y: 40, tip: "Your phone is back home as a result of the finder calling the number on the label." }
    ]
  },
  email: EMAIL,
  // Optional "who runs this" line in the footer. Leave empty until Bob approves the wording.
  about: "",
  // Small fold-out notes at the bottom of the page (Returns wording approved by Bob, Nov 2026).
  policyNote: "Last updated November 2026.",
  policies: [
    { t: "Shipping", body: [
      "We ship to US addresses only. Shipping is $3 per order. The 12 and 20 label packs, pillbox labels and general labels ship free.",
      "Labels are mailed by US Mail. Please allow 5 to 7 days for delivery."
    ] },
    { t: "Returns and refunds", body: [
      "Each label is printed with the number you give us, so please check it carefully before you pay. Because labels are made to order, we can't take returns.",
      "If your labels arrive damaged, or we printed the number wrong, notify us within 30 days and we will reprint them free."
    ] },
    { t: "Privacy", body: [
      "We collect only what we need to make and mail your order: your name, email, shipping address and the phone number to print.",
      "PayPal handles your payment. We never see your card details.",
      "We use your details only to make, ship and answer questions about your order. We never sell them. Your name, email and address go only to PayPal (to take payment) and the postal service (to deliver). The phone number you give us is never shared.",
      "For pillbox labels, the medication details you enter are used only to print your labels. They are never shared, not even with PayPal.",
      "We don't use advertising or tracking cookies. PayPal may use cookies when you pay.",
      `To see or delete your details, email ${EMAIL}.`
    ] },
    { t: "Terms", body: [
      "Prices are in US dollars. By ordering, you confirm the number on the label belongs to someone who agrees to be contacted, such as a relative or close friend.",
      "The label helps a finder reach someone you trust. We can't promise a lost phone will be returned."
    ] }
  ],
  foot: "©2026 RFR FastFindLabel",
  pausedNote: "Orders open very soon. Questions? Email info@fastfindlabel.com."
};
