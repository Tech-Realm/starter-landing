// Every word on the page lives here. Change copy, plans, FAQ and links in this file;
// the layout (assets/render.js) and the styling (assets/site.css) never need to change for a copy edit.
// After editing, run `npm run bake` so index.html carries the new copy for visitors without JavaScript.
//
// Offcut is a fictional product invented for this template. Replace all of it with your own.

export default {
  meta: {
    title: "Offcut: a folder of notes in, a printed zine out",
    description:
      "Offcut lays out a folder of notes, photos and screenshots as a small printed zine, prints it in two inks and posts it to you.",
    ogImage: "og.png",
  },

  brand: { name: "Offcut" },

  nav: [
    { label: "What goes in", href: "#sources" },
    { label: "Sizes", href: "#formats" },
    { label: "How it works", href: "#process" },
    { label: "Pricing", href: "#pricing" },
    { label: "Questions", href: "#faq" },
  ],

  hero: {
    // One array item per headline line. Keep each line under about 16 characters so it fits a phone.
    lines: ["Notes go in.", "A zine lands", "on your doormat."],
    lede: "Offcut lays out a folder of notes, photos and screenshots as a small zine, prints it in two inks and posts it to you.",
    primary: { label: "Get early access", href: "#early-access" },
    secondary: { label: "See how it works", href: "#process" },
    spec: "16 pages. Two inks. Two staples.",
    // The little zine drawn in the hero.
    zine: {
      title: ["Night bus", "diaries"],
      issue: "Issue 4",
      inside: ["Things overheard on the N29", "Seven stops, seven strangers", "Flat 3B recipe swap"],
      number: "07",
    },
  },

  marquee: {
    label: "Things people print with Offcut",
    items: ["Tour diaries", "Recipe swaps", "Club newsletters", "Field notes", "Wedding programmes", "Poetry", "Allotment reports", "Fanzines"],
  },

  sources: {
    lines: ["Bring whatever", "you have."],
    intro: "No template to fill in. Drop the folder as it is and Offcut works out what each file should become on paper.",
    // kind picks the preview drawing: text | photo | shot | hand | link
    items: [
      { kind: "text", name: "Markdown and plain text", note: "Headings become headlines. Lists stay lists." },
      { kind: "photo", name: "Photos and scans", note: "Turned into a one-ink halftone that prints crisp." },
      { kind: "shot", name: "Screenshots", note: "Cropped to the conversation and reset in type." },
      { kind: "hand", name: "Handwriting", note: "Photograph the page. It prints as written, cleaned up." },
      { kind: "link", name: "Links", note: "Each one becomes a short code in the margin." },
    ],
  },

  formats: {
    lines: ["Three sizes,", "one stapler."],
    intro: "Pick a size when you order. You can change it up to the moment you approve the proof.",
    // tone: paper | blue | ink
    items: [
      {
        tone: "paper",
        name: "Pocket",
        size: "A6",
        body: "Fits a back pocket and a standard envelope. The one to start with.",
        specs: [["Trim", "105 × 148 mm"], ["Pages", "16"], ["Binding", "Two staples"], ["Smallest run", "25 copies"]],
      },
      {
        tone: "blue",
        name: "Standard",
        size: "A5",
        body: "Room for photos and longer pieces. Most club newsletters end up here.",
        specs: [["Trim", "148 × 210 mm"], ["Pages", "24"], ["Binding", "Two staples"], ["Smallest run", "25 copies"]],
      },
      {
        tone: "ink",
        name: "Fold-out",
        size: "A3",
        body: "Eight panels on one side and a full poster on the other. No staples at all.",
        specs: [["Flat", "297 × 420 mm"], ["Folds to", "A5"], ["Binding", "Folded only"], ["Smallest run", "50 copies"]],
      },
    ],
  },

  process: {
    lines: ["From folder", "to letterbox."],
    steps: [
      { art: "drop", title: "Drop the folder", body: "Drag in a folder or connect a notes app. Nothing needs renaming, tagging or tidying first.", files: ["tour-notes.md", "IMG_2041.jpg", "setlist.png"] },
      { art: "layout", title: "Offcut lays it out", body: "Pieces are ordered, headlines are set and photos are converted for print. You get a first layout in about a minute." },
      { art: "proof", title: "Proof it on your phone", body: "Flip through every spread. Move a piece, swap a photo or change the spot colour, then approve the proof.", action: "Approve proof" },
      { art: "post", title: "Printed, stapled, posted", body: "Your run is printed in two inks, folded, stapled and posted in a paper envelope. No plastic.", to: ["A. Reader", "12 Sample Street", "Anytown"] },
    ],
  },

  interlude: {
    lines: ["Nobody pins", "a browser tab", "to the fridge."],
  },

  numbers: {
    lines: ["One issue,", "by the numbers."],
    // value: digits only, they are shown on the split-flap board.
    items: [
      { value: "16", label: "pages in a Pocket issue" },
      { value: "2", label: "inks: black and one spot colour" },
      { value: "25", label: "copies in the smallest run" },
      { value: "5", label: "working days from proof to post" },
    ],
    note: "Sample figures for a made-up product.",
  },

  pricing: {
    lines: ["Pay for paper,", "not for seats."],
    intro: "Laying out is free for as long as you like. You pay when something gets printed.",
    periods: { monthly: "Monthly", yearly: "Yearly" },
    yearlyBadge: "2 months free",
    currency: "$",
    // monthly = price per month when billed monthly. yearly = price for the whole year.
    plans: [
      {
        id: "proof",
        name: "Proof",
        monthly: 0,
        yearly: 0,
        blurb: "Lay out as many issues as you like and read them on screen.",
        features: ["Unlimited layouts", "On-screen proofs", "PDF export with a watermark"],
        cta: "Get early access",
      },
      {
        id: "run",
        name: "Run",
        featured: true,
        monthly: 18,
        yearly: 180,
        blurb: "One printed run a month, posted to you.",
        features: ["25 copies of one issue each month", "Pocket or Standard size", "Black plus one spot colour", "Posted to one address"],
        cta: "Get early access",
      },
      {
        id: "press",
        name: "Press",
        monthly: 60,
        yearly: 600,
        blurb: "For clubs and small publishers with a mailing list.",
        features: ["150 copies each month", "All three sizes", "A second spot colour", "Posted to up to 150 addresses"],
        cta: "Get early access",
      },
    ],
    note: "Sample prices. Postage inside one country is included.",
  },

  faq: {
    lines: ["Questions,", "answered."],
    items: [
      { q: "Do I need to know how to design?", a: "No. Offcut makes the layout decisions and shows you a proof. You can move pieces around or leave it exactly as it comes out." },
      { q: "What does two inks mean?", a: "Every issue is printed in black plus one spot colour you choose. Photos become halftones in one of the two, which is what gives a zine its look and keeps the price low." },
      { q: "Can I see it before it is printed?", a: "Always. Nothing goes to the press until you approve the proof, and laying out is free on every plan." },
      { q: "How long does it take to arrive?", a: "Runs are printed twice a week. Most orders are in the post within five working days of the approved proof." },
      { q: "Who owns what I upload?", a: "You do. Your files are used to make your issue and nothing else, and you can delete them at any time." },
      { q: "Can I post copies to other people?", a: "On the Press plan you can upload a list of addresses and each copy is posted separately." },
    ],
  },

  cta: {
    id: "early-access",
    lines: ["Be in the", "first print run."],
    body: "Leave an address and we will write once, when the press is ready for you.",
    label: "Email address",
    placeholder: "you@example.com",
    button: "Get early access",
    fine: "One email. No newsletter.",
    success: "Early access requested",
    demo: "Demo mode: nothing was sent. This is the request the page would post.",
    reset: "Use a different address",
    errors: {
      empty: "Enter your email address.",
      invalid: "That does not look like an email address. Check for a missing @ or a typo after the dot.",
    },
  },

  footer: {
    blurb: "A small press for the things you already wrote down.",
    note: "Offcut is a fictional product. This page is the starter-landing template.",
    links: [
      { label: "Pricing", href: "#pricing" },
      { label: "Questions", href: "#faq" },
      { label: "Early access", href: "#early-access" },
      { label: "A missing page", href: "404.html" },
    ],
  },
};
