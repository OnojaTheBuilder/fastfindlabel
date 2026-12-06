// All site text lives here. Edit the text between the quotes.
const EMAIL = "info@fastfindlabel.com";
export const C = {
  brand: "Fast Find Label",
  tagline: "Your Phone's way Home",
  // Search result description (keep under about 155 characters).
  seoDescription: "Phone return labels with the number of someone you trust, so whoever finds your lost phone has a number to call. Waterproof, no app. From $10, USA.",
  // Top of the home page (the "hook"). Seal and Christmas date need Bob's OK before going live.
  hero: {
    xmas: "🎄 Order by Dec [date] for Christmas delivery",
    xmasUntil: "2026-12-25",
    seal: "Made by Bob, 85 · Bellefontaine, Ohio",
    rotate: ["🔒 Locked phone? Still returnable.", "🔋 Dead battery? Still returnable.", "📵 No app, no signal, no setup.", "🎁 The stocking stuffer that brings phones home."],
    q: "Is your phone findable?", qGift: "Is Mom's or Dad's phone findable?",
    no: "Not yet", yes: "Yes",
    yesMsg: "Great! What about Mom's or Dad's? 😊",
    cta: "Get My Labels – from $10", ctaGift: "Get Labels for Mom & Dad – from $10",
    anchor: "2 labels for $10, less than most phone cases.",
    trust: ["✓ Free reprint if anything's wrong", "✓ Your number is never shared", "💚 $1 to children's cancer research"],
    gift: "Buying for someone else?",
    giftLine: "Put YOUR number on their phone, so if they ever lose it, the finder calls you.",
    tiles: [
      { icon: "📱", t: "Phone labels", href: "#order" },
      { icon: "💊", t: "Pillbox labels", href: "/pillbox/" },
      { icon: "🏥", t: "Nursing homes", fac: true }
    ]
  },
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
  pill: {
    link: "Need pillbox medication labels? Click here",
    eyebrow: "New from Fast Find Label",
    title: "Pillbox Medication Labels",
    intro: "Clear, printed labels for your pill box. One label for each medication, with the name, dosage, how often and instructions.",
    price: [{ max: 10, p: 30 }, { max: 20, p: 40 }],
    tiers: ["Up to 10 labels", "11 to 20 labels"],
    free: "Free shipping",
    max: 20,
    // Line lengths keep each line on one row of the printed label.
    len: { name: 24, dose: 12, freq: 16, instr: 28 },
    // How each line starts on the printed label (Bob's format). Admin "Copy label text" uses the same words.
    prefix: { name: "medn/drug:", dose: "dosage:", freq: "frequency:", instr: "instrns:" },
    fields: { name: "Medication / drug", dose: "Dosage", freq: "Frequency", instr: "Instructions" },
    ph: { name: "e.g. Lisinopril", dose: "e.g. 50 mg", freq: "e.g. 1x daily", instr: "e.g. take early am with food" },
    sample: { src: "/images/pill-sample.png", alt: "Example pillbox label: medn/drug: xyz drug, dosage: 50 mg, frequency: 1x daily, instrns: take early am with food", w: 511, h: 173, cap: "Example label. Yours will show the details you type below." },
    steps: ["Type each medication below", "Pay securely with PayPal", "Your labels are printed and mailed to you"],
    formTitle: "Your labels",
    lab: "Label {n}", add: "+ Add another label", remove: "Remove",
    count: "{n} label(s)", left: "{n} more can be added",
    privacy: "Your privacy is guaranteed! The medication details you enter are used only to print your labels. We never share them.",
    shipTitle: "Where should we mail them?",
    back: "← Back to phone labels",
    thanks: "Thank you, {name}! Your order for {q} pillbox labels is paid. Total: ${total}. PayPal will email your receipt."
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
      "We ship to US addresses only. Shipping is $3 per order. The 12 and 20 label packs and pillbox labels ship free.",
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
