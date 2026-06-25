// Mock database for SmartElectro B2B Marketplace Platform

export const CATEGORIES = [
  { id: "ev-chargers", name: "EV Chargers (AC & DC Fast)", icon: "🔌" },
  { id: "induction-systems", name: "Commercial Induction Systems", icon: "🍳" },
  { id: "industrial-equip", name: "Industrial Electrical Equipment", icon: "⚡" },
  { id: "solar-energy", name: "Solar & Renewable Energy", icon: "☀️" },
  { id: "wiring-components", name: "Wiring & Components", icon: "🧵" },
  { id: "automation-systems", name: "Automation Systems", icon: "🤖" }
];

export const SUPPLIERS = [
  {
    id: "sup-delta",
    name: "Delta Power Solutions India",
    logo: "Δ",
    location: "Bangalore, Karnataka",
    gstVerified: true,
    gstin: "29AAAAA1111A1Z1",
    rating: 4.8,
    certifications: ["ISO 9001", "CE", "BIS"],
    memberSince: "2021",
    featured: true
  },
  {
    id: "sup-abb",
    name: "ABB Power & EV Grid Ltd",
    logo: "ABB",
    location: "Pune, Maharashtra",
    gstVerified: true,
    gstin: "27BBBBB2222B2Z2",
    rating: 4.9,
    certifications: ["ISO 14001", "CE", "UL", "BIS"],
    memberSince: "2019",
    featured: true
  },
  {
    id: "sup-apex",
    name: "Apex Catering & Kitchen Tech",
    logo: "A",
    location: "Ahmedabad, Gujarat",
    gstVerified: true,
    gstin: "24CCCCC3333C3Z3",
    rating: 4.6,
    certifications: ["ISO 9001", "NSF"],
    memberSince: "2020",
    featured: false
  },
  {
    id: "sup-lt-elec",
    name: "Larsen & Toubro B2B Supply",
    logo: "L&T",
    location: "Chennai, Tamil Nadu",
    gstVerified: true,
    gstin: "33DDDDD4444D4Z4",
    rating: 4.7,
    certifications: ["ISO 9001", "BIS", "RoHS"],
    memberSince: "2018",
    featured: true
  },
  {
    id: "sup-polycab",
    name: "Polycab Wires & Cables Ltd",
    logo: "P",
    location: "Vapi, Gujarat",
    gstVerified: true,
    gstin: "24EEEEE5555E5Z5",
    rating: 4.5,
    certifications: ["ISO 9001", "CE", "BIS"],
    memberSince: "2017",
    featured: false
  }
];

export const PRODUCTS = [
  // EV Chargers Category
  {
    id: "prod-ev-7kw",
    name: "SmartElectro Home AC Charger 7kW",
    category: "ev-chargers",
    supplierId: "sup-delta",
    brand: "Delta",
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    moq: 5,
    deliveryDays: 5,
    certifications: ["CE", "BIS", "RoHS"],
    description: "Compact wall-mount electric vehicle charging station, ideal for private residential parking lots and apartments. Supports standard Type 2 connector.",
    specifications: {
      "Voltage": "230V AC",
      "Power Output": "7.4 kW",
      "Charging Speed": "7kW",
      "Connector Type": "Type 2",
      "IP Rating": "IP65 Weatherproof",
      "Weight": "4.5 kg",
      "Warranty": "2 Years"
    },
    priceTiers: [
      { minQty: 5, maxQty: 10, price: 28000 },
      { minQty: 11, maxQty: 50, price: 25500 },
      { minQty: 51, maxQty: null, price: 23000 }
    ],
    fixedPrice: true
  },
  {
    id: "prod-ev-22kw",
    name: "Pro-Charge Commercial AC Charger 22kW",
    category: "ev-chargers",
    supplierId: "sup-delta",
    brand: "Delta",
    image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    moq: 3,
    deliveryDays: 7,
    certifications: ["CE", "BIS", "IEC 61851"],
    description: "Premium dual-gun commercial AC charger for workplaces, retail parking, and commercial charging hubs. Robust metal casing with RFID and app payment integration.",
    specifications: {
      "Voltage": "415V Three-Phase",
      "Power Output": "22 kW (11kW x 2)",
      "Charging Speed": "22kW",
      "Connector Type": "Type 2 Dual-Gun",
      "IP Rating": "IP54",
      "Weight": "12 kg",
      "Warranty": "3 Years"
    },
    priceTiers: [
      { minQty: 3, maxQty: 5, price: 65000 },
      { minQty: 6, maxQty: 20, price: 61000 },
      { minQty: 21, maxQty: null, price: 58000 }
    ],
    fixedPrice: true
  },
  {
    id: "prod-ev-60kw",
    name: "Ultra-Fast DC Charger 60kW Dual-Gun",
    category: "ev-chargers",
    supplierId: "sup-abb",
    brand: "ABB",
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    moq: 1,
    deliveryDays: 15,
    certifications: ["CE", "BIS", "CCS2 Certified", "ISO 15118"],
    description: "High-power public charging station providing quick DC charging for EV buses, taxis, and fleet operations. Cloud-connected with OCPP 1.6J support.",
    specifications: {
      "Voltage": "480V AC Input",
      "Power Output": "60 kW DC",
      "Charging Speed": "60kW",
      "Connector Type": "CCS2 Dual-Connector",
      "IP Rating": "IP55 Outdoor",
      "Weight": "180 kg",
      "Warranty": "5 Years"
    },
    priceTiers: [
      { minQty: 1, maxQty: 2, price: 480000 },
      { minQty: 3, maxQty: 10, price: 440000 },
      { minQty: 11, maxQty: null, price: 410000 }
    ],
    fixedPrice: false // RFQ Preferred
  },
  {
    id: "prod-ev-120kw",
    name: "Hyper-Grid DC Fast Charger 120kW+",
    category: "ev-chargers",
    supplierId: "sup-abb",
    brand: "ABB",
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    moq: 1,
    deliveryDays: 20,
    certifications: ["CE", "BIS", "CCS2", "CHAdeMO", "DIN 70121"],
    description: "Highway hyper-charger for ultra-fast EV charging. Can charge EV batteries from 10% to 80% in less than 20 minutes.",
    specifications: {
      "Voltage": "415V Three-Phase AC Input",
      "Power Output": "120 kW (Dynamic Sharing)",
      "Charging Speed": "120kW+",
      "Connector Type": "CCS2 + CHAdeMO",
      "IP Rating": "IP55 Outdoor",
      "Weight": "350 kg",
      "Warranty": "5 Years"
    },
    priceTiers: [
      { minQty: 1, maxQty: 2, price: 850000 },
      { minQty: 3, maxQty: 5, price: 790000 },
      { minQty: 6, maxQty: null, price: 740000 }
    ],
    fixedPrice: false
  },

  // Commercial Induction Systems
  {
    id: "prod-ind-single",
    name: "Industrial Single Zone Induction Cooktop 3500W",
    category: "induction-systems",
    supplierId: "sup-apex",
    brand: "KitchenMaster",
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    moq: 10,
    deliveryDays: 6,
    certifications: ["ISO 9001", "CE", "BIS"],
    description: "High-power stainless steel countertop induction range for commercial kitchens, catering, and busy buffet stations. Features precision touch control and 10 power levels.",
    specifications: {
      "Voltage": "220-240V AC",
      "Power Output": "3.5 kW",
      "Material": "Heavy-Duty Stainless Steel & Ceramic Glass",
      "Dimensions": "340 x 440 x 120 mm",
      "Weight": "6.8 kg",
      "Warranty": "1 Year"
    },
    priceTiers: [
      { minQty: 10, maxQty: 25, price: 12500 },
      { minQty: 26, maxQty: 100, price: 11000 },
      { minQty: 101, maxQty: null, price: 9800 }
    ],
    fixedPrice: true,
    oemAvailable: true
  },
  {
    id: "prod-ind-quad",
    name: "Heavy Duty 4-Zone Commercial Induction Cooker 15kW",
    category: "induction-systems",
    supplierId: "sup-apex",
    brand: "KitchenMaster",
    image: "https://images.unsplash.com/photo-1506368249639-73a05d6f6488?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    moq: 2,
    deliveryDays: 12,
    certifications: ["ISO 9001", "NSF", "CE"],
    description: "Full-size commercial range featuring 4 independent cooking zones. Designed for continuous heavy duty cooking in hotels, restaurants, and canteens.",
    specifications: {
      "Voltage": "415V Three-Phase AC",
      "Power Output": "15 kW (3.75kW x 4)",
      "Material": "SUS304 Stainless Steel",
      "Dimensions": "800 x 800 x 850 mm",
      "Weight": "55 kg",
      "Warranty": "2 Years"
    },
    priceTiers: [
      { minQty: 2, maxQty: 5, price: 115000 },
      { minQty: 6, maxQty: 15, price: 105000 },
      { minQty: 16, maxQty: null, price: 95000 }
    ],
    fixedPrice: false,
    oemAvailable: true
  },

  // Industrial Electrical Equipment
  {
    id: "prod-ind-trans",
    name: "Three-Phase Oil Immersed Distribution Transformer 100kVA",
    category: "industrial-equip",
    supplierId: "sup-lt-elec",
    brand: "L&T",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "",
    moq: 1,
    deliveryDays: 25,
    certifications: ["BIS IS 2026", "BEE 5-Star Rated"],
    description: "Standard industrial power distribution transformer designed for factories, residential societies, and construction sites. Highly efficient and low maintenance.",
    specifications: {
      "Voltage Rating": "11kV / 433V AC",
      "Capacity": "100 kVA",
      "Cooling Type": "ONAN (Oil Natural Air Natural)",
      "Winding Material": "Electrolytic Copper",
      "Weight (with Oil)": "650 kg",
      "Warranty": "3 Years"
    },
    priceTiers: [
      { minQty: 1, maxQty: 3, price: 185000 },
      { minQty: 4, maxQty: 10, price: 172000 },
      { minQty: 11, maxQty: null, price: 160000 }
    ],
    fixedPrice: false
  },
  {
    id: "prod-ind-acb",
    name: "Industrial Air Circuit Breaker (ACB) 1600A 3-Pole",
    category: "industrial-equip",
    supplierId: "sup-lt-elec",
    brand: "L&T",
    image: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "",
    moq: 2,
    deliveryDays: 8,
    certifications: ["CE", "BIS", "IEC 60947-2"],
    description: "High-performance air circuit breaker for low-voltage switchboards. Protects electrical installations from overloads, short circuits, and earth faults.",
    specifications: {
      "Current Rating": "1600 Amps",
      "Number of Poles": "3-Pole (TP)",
      "Breaking Capacity": "65 kA",
      "Type": "Draw-out / Motorized",
      "Weight": "42 kg",
      "Warranty": "1.5 Years"
    },
    priceTiers: [
      { minQty: 2, maxQty: 5, price: 92000 },
      { minQty: 6, maxQty: 15, price: 87000 },
      { minQty: 16, maxQty: null, price: 82000 }
    ],
    fixedPrice: true
  },

  // Solar & Renewable Energy
  {
    id: "prod-sol-panel",
    name: "Monocrystalline Bifacial Solar Panel 550W",
    category: "solar-energy",
    supplierId: "sup-lt-elec",
    brand: "Waaree",
    image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "",
    moq: 50,
    deliveryDays: 10,
    certifications: ["CE", "BIS", "TUV Certified", "IEC 61215"],
    description: "High-efficiency bifacial solar module that generates power from both front and back sides. Ideal for large utility scale solar farms and rooftop commercial units.",
    specifications: {
      "Maximum Power": "550 Watts",
      "Cell Type": "Monocrystalline Perc",
      "Efficiency": "21.3 %",
      "Open Circuit Voltage": "49.6 V",
      "Dimensions": "2278 x 1134 x 35 mm",
      "Weight": "28.5 kg",
      "Warranty": "12 Years Product, 25 Years Performance"
    },
    priceTiers: [
      { minQty: 50, maxQty: 200, price: 14500 },
      { minQty: 201, maxQty: 1000, price: 13200 },
      { minQty: 1001, maxQty: null, price: 12000 }
    ],
    fixedPrice: true
  },

  // Wiring & Components
  {
    id: "prod-cab-copper",
    name: "Flame Retardant Industrial Copper Cable (4 Core 16 Sq.mm)",
    category: "wiring-components",
    supplierId: "sup-polycab",
    brand: "Polycab",
    image: "https://images.unsplash.com/photo-1617791160536-598cf32026fb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    videoUrl: "",
    moq: 10,
    deliveryDays: 4,
    certifications: ["IS 694", "CE", "RoHS"],
    description: "Flame Retardant (FR) multi-core copper flexible cable suitable for conduits, ducting, and internal wiring of industrial machines and main distribution panels.",
    specifications: {
      "Conductor Material": "Electrolytic Grade Copper",
      "Number of Cores": "4 Core",
      "Cable Size": "16 Sq.mm",
      "Voltage Rating": "1100V",
      "Roll Length": "100 meters",
      "Color Code": "Red, Yellow, Blue, Black"
    },
    priceTiers: [
      { minQty: 10, maxQty: 50, price: 16500 },
      { minQty: 51, maxQty: 200, price: 15200 },
      { minQty: 201, maxQty: null, price: 14000 }
    ],
    fixedPrice: true
  }
];

export const INITIAL_RFQS = [
  {
    id: "rfq-101",
    productName: "60kW DC fast chargers for EV Fleet Depot",
    category: "ev-chargers",
    quantity: 15,
    location: "Gurugram, Haryana",
    deadline: "2026-07-25",
    status: "Open",
    leadScore: "Hot",
    assignedManager: "Aman Sharma",
    notes: "Requires CCS2 standard. Installation services and a 3-year AMC contract must be included.",
    timestamp: "2026-06-24T14:30:00Z",
    docUrl: "rfq_specification_101.pdf",
    quotes: [
      {
        supplierId: "sup-abb",
        pricePerUnit: 420000,
        totalQuote: 6300000,
        timelineDays: 12,
        terms: "50% advance, 50% on delivery. Includes 3 years AMC. Delivery charges extra.",
        date: "2026-06-25T08:00:00Z",
        status: "Pending Review"
      }
    ]
  },
  {
    id: "rfq-102",
    productName: "Bulk Canteen Multi-Cook Induction Ranges (OEM Brand)",
    category: "induction-systems",
    quantity: 8,
    location: "Hyderabad, Telangana",
    deadline: "2026-08-10",
    status: "Quoted",
    leadScore: "Warm",
    assignedManager: "Priya Nair",
    notes: "Needs OEM custom branding 'ChefTech' on the front panel and high grade SUS304 steel. 10kW per unit capacity.",
    timestamp: "2026-06-23T09:15:00Z",
    docUrl: "",
    quotes: [
      {
        supplierId: "sup-apex",
        pricePerUnit: 98000,
        totalQuote: 784000,
        timelineDays: 18,
        terms: "40% advance, 60% post-testing. Laser engraving OEM branding included.",
        date: "2026-06-24T11:00:00Z",
        status: "Accepted"
      }
    ]
  },
  {
    id: "rfq-103",
    productName: "100kVA Distribution Transformers",
    category: "industrial-equip",
    quantity: 3,
    location: "Jaipur, Rajasthan",
    deadline: "2026-07-15",
    status: "Open",
    leadScore: "Cold",
    assignedManager: "Rohan Das",
    notes: "Regular construction project supply. Looking for competitive pricing, open to aluminium winding alternatives if cheaper.",
    timestamp: "2026-06-24T18:00:00Z",
    docUrl: "",
    quotes: []
  }
];

export const INITIAL_ORDERS = [
  {
    id: "ord-8001",
    date: "2026-06-24T11:30:00Z",
    buyerName: "Vidyut Infra projects Ltd",
    buyerGstin: "27AAACV1234D1Z2",
    buyerLocation: "Mumbai, Maharashtra",
    supplierId: "sup-delta",
    supplierName: "Delta Power Solutions India",
    productId: "prod-ev-22kw",
    productName: "Pro-Charge Commercial AC Charger 22kW",
    quantity: 10,
    unitPrice: 61000,
    subtotal: 610000,
    gstAmount: 109800,
    shippingCost: 5500,
    totalPrice: 725300,
    paymentMethod: "Bank Transfer (NEFT)",
    status: "Paid",
    invoiceUrl: "invoice-8001.pdf",
    poUrl: "po-8001.pdf"
  },
  {
    id: "ord-8002",
    date: "2026-06-25T09:45:00Z",
    buyerName: "Solux Power Corp",
    buyerGstin: "08AAAAP9999M1Z9",
    buyerLocation: "Jaipur, Rajasthan",
    supplierId: "sup-polycab",
    supplierName: "Polycab Wires & Cables Ltd",
    productId: "prod-cab-copper",
    productName: "Flame Retardant Industrial Copper Cable (4 Core 16 Sq.mm)",
    quantity: 60,
    unitPrice: 15200,
    subtotal: 912000,
    gstAmount: 164160,
    shippingCost: 8500,
    totalPrice: 1084660,
    paymentMethod: "Credit Terms (30 Days)",
    status: "Pending",
    invoiceUrl: "invoice-8002.pdf",
    poUrl: "po-8002.pdf"
  }
];

export const ANALYTICS_DATA = {
  totalRevenue: 1809960,
  ordersCount: 2,
  rfqsCount: 3,
  conversionRate: 66.6,
  revenueByCategory: [
    { name: "EV Chargers", value: 725300 },
    { name: "Wiring & Components", value: 1084660 },
    { name: "Others", value: 0 }
  ],
  leadsByScore: {
    hot: 1,
    warm: 1,
    cold: 1
  }
};
