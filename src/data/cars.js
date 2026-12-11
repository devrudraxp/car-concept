import { formatINR, formatLakh, fullName } from "@/utils/formatters";

const img = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600`;

export const fallbackCars = [
  {
    slug: "maruti-suzuki-swift", brand: "Maruti Suzuki", model: "Swift", bodyType: "Hatchback", fuel: "Petrol",
    transmission: "5-speed MT / AMT", seats: 5, price: 649000, year: 2025, status: "Available", popularity: 98,
    image: img(18316714), engine: "1.2L 3-cylinder petrol", power: "80.5 bhp", torque: "111.7 Nm", mileage: "Up to 24.8 km/l (claimed)", efficiencyValue: 24.8,
    dimensions: "3860 × 1735 × 1520 mm", bootSpace: "265 L", safety: ["6 airbags", "Electronic stability control", "Hill hold assist"],
    highlights: ["Lightweight Heartect platform", "9-inch SmartPlay Pro+", "Wireless phone connectivity"],
    description: "A nimble, efficient hatchback for Indian city streets, with a broad service network and an easy-to-drive footprint.",
    tags: ["trending", "budget"], featured: true, offerCheck: true,
  },
  {
    slug: "maruti-suzuki-baleno", brand: "Maruti Suzuki", model: "Baleno", bodyType: "Hatchback", fuel: "Petrol",
    transmission: "5-speed MT / AMT", seats: 5, price: 670000, year: 2025, status: "Available", popularity: 93,
    image: img(28332900), engine: "1.2L DualJet petrol", power: "88.5 bhp", torque: "113 Nm", mileage: "Up to 22.9 km/l (claimed)", efficiencyValue: 22.9,
    dimensions: "3990 × 1745 × 1500 mm", bootSpace: "318 L", safety: ["Up to 6 airbags", "ESP with hill hold", "Rear parking camera"],
    highlights: ["Head-up display on select trims", "360-degree camera", "Premium Nexa cabin"],
    description: "A spacious premium hatchback balancing everyday comfort, useful technology and sensible running costs.",
    tags: ["trending", "budget"], offerCheck: true,
  },
  {
    slug: "tata-altroz", brand: "Tata Motors", model: "Altroz", bodyType: "Hatchback", fuel: "Diesel",
    transmission: "5-speed MT / DCA (fuel dependent)", seats: 5, price: 689000, year: 2025, status: "Available", popularity: 87,
    image: img(39581794), engine: "1.2L petrol / 1.5L diesel", power: "Up to 88.8 bhp", torque: "Up to 200 Nm", mileage: "Up to 23.6 km/l (claimed)", efficiencyValue: 23.6,
    dimensions: "3990 × 1755 × 1523 mm", bootSpace: "345 L", safety: ["6 airbags standard", "Electronic stability program", "ISOFIX mounts"],
    highlights: ["90-degree opening doors", "Cruise control", "Selectable petrol, diesel and CNG options"],
    description: "A design-led premium hatch with a reassuring safety focus and an unusually broad choice of powertrains.",
    tags: ["trending"], featured: true,
  },
  {
    slug: "hyundai-i20", brand: "Hyundai", model: "i20", bodyType: "Hatchback", fuel: "Petrol",
    transmission: "5-speed MT / IVT", seats: 5, price: 704000, year: 2025, status: "Available", popularity: 85,
    image: img(17078606), engine: "1.2L Kappa petrol", power: "Up to 87 bhp", torque: "114.7 Nm", mileage: "Up to 20.4 km/l (claimed)", efficiencyValue: 20.4,
    dimensions: "3995 × 1775 × 1505 mm", bootSpace: "311 L", safety: ["6 airbags standard", "Vehicle stability management", "Hill-start assist"],
    highlights: ["10.25-inch infotainment", "Bose audio on select trims", "Bluelink connected features"],
    description: "A polished premium hatchback with a feature-rich cabin, refined petrol power and confident highway manners.",
    tags: ["trending"],
  },
  {
    slug: "tata-tiago", brand: "Tata Motors", model: "Tiago", bodyType: "Hatchback", fuel: "CNG",
    transmission: "5-speed MT / AMT", seats: 5, price: 500000, year: 2025, status: "Available", popularity: 82,
    image: img(17720659), engine: "1.2L Revotron petrol / CNG", power: "Up to 84.8 bhp", torque: "113 Nm (petrol)", mileage: "Up to 26.5 km/kg (claimed)", efficiencyValue: 26.5,
    dimensions: "3765 × 1677 × 1535 mm", bootSpace: "242 L", safety: ["Dual front airbags", "Corner stability control", "Rear parking sensors"],
    highlights: ["Twin-cylinder CNG packaging", "10.25-inch infotainment on select trims", "Compact city-friendly turning circle"],
    description: "An accessible urban runabout with practical CNG technology and equipment that punches above its footprint.",
    tags: ["budget"], offerCheck: true,
  },
  {
    slug: "maruti-suzuki-dzire", brand: "Maruti Suzuki", model: "Dzire", bodyType: "Sedan", fuel: "Petrol",
    transmission: "5-speed MT / AMT", seats: 5, price: 679000, year: 2025, status: "Available", popularity: 91,
    image: img(37718607), engine: "1.2L 3-cylinder petrol", power: "80.5 bhp", torque: "111.7 Nm", mileage: "Up to 25.7 km/l (claimed)", efficiencyValue: 25.7,
    dimensions: "3995 × 1735 × 1525 mm", bootSpace: "382 L", safety: ["6 airbags", "Electronic stability program", "360-degree camera on select trims"],
    highlights: ["Generous rear legroom", "Efficient Z-series engine", "Factory CNG availability"],
    description: "A compact sedan tailored to Indian families, pairing a usable boot with low-stress ownership and excellent efficiency.",
    tags: ["trending", "budget"], featured: true,
  },
  {
    slug: "honda-city", brand: "Honda", model: "City", bodyType: "Sedan", fuel: "Petrol",
    transmission: "6-speed MT / CVT", seats: 5, price: 1200000, year: 2025, status: "Available", popularity: 89,
    image: img(16350068), gallery: [img(16350068), img(14120866)], engine: "1.5L i-VTEC petrol", power: "119.4 bhp", torque: "145 Nm", mileage: "Up to 18.4 km/l (claimed)", efficiencyValue: 18.4,
    dimensions: "4583 × 1748 × 1489 mm", bootSpace: "506 L", safety: ["6 airbags", "Honda Sensing on select trims", "LaneWatch camera"],
    highlights: ["Spacious rear cabin", "Naturally aspirated refinement", "ADAS availability"],
    description: "The quintessential Indian midsize sedan: comfortable, refined and engineered for effortless long-distance driving.",
    tags: ["trending"], featured: true,
  },
  {
    slug: "hyundai-verna", brand: "Hyundai", model: "Verna", bodyType: "Sedan", fuel: "Petrol",
    transmission: "6-speed MT / IVT / 7-speed DCT", seats: 5, price: 1107000, year: 2025, status: "Available", popularity: 88,
    image: img(35888625), gallery: [img(35888625), img(20573258)], engine: "1.5L MPi / 1.5L turbo GDi", power: "Up to 157.6 bhp", torque: "Up to 253 Nm", mileage: "Up to 20.6 km/l (claimed)", efficiencyValue: 20.6,
    dimensions: "4535 × 1765 × 1475 mm", bootSpace: "528 L", safety: ["6 airbags standard", "Hyundai SmartSense ADAS", "Electronic stability control"],
    highlights: ["Switchable climate and audio controls", "Heated and ventilated front seats", "Turbo-petrol performance option"],
    description: "A sharply styled sedan that combines a big-car cabin with advanced driver assistance and a genuinely quick turbo option.",
    tags: ["trending"],
  },
  {
    slug: "volkswagen-virtus", brand: "Volkswagen", model: "Virtus", bodyType: "Sedan", fuel: "Petrol",
    transmission: "6-speed MT / AT / 7-speed DSG", seats: 5, price: 1156000, year: 2025, status: "Available", popularity: 84,
    image: img(17217468), gallery: [img(17217468), img(36416779)], engine: "1.0L TSI / 1.5L TSI", power: "Up to 148 bhp", torque: "Up to 250 Nm", mileage: "Up to 20.8 km/l (claimed)", efficiencyValue: 20.8,
    dimensions: "4561 × 1752 × 1507 mm", bootSpace: "521 L", safety: ["Up to 6 airbags", "Electronic stability control", "Multi-collision brakes"],
    highlights: ["Active cylinder technology on 1.5 TSI", "Digital cockpit", "European driving dynamics"],
    description: "A driver-focused midsize sedan with taut chassis tuning, strong turbo-petrol engines and an impressively large boot.",
    tags: ["enthusiast"],
  },
  {
    slug: "skoda-slavia", brand: "Skoda", model: "Slavia", bodyType: "Sedan", fuel: "Petrol",
    transmission: "6-speed MT / AT / 7-speed DSG", seats: 5, price: 1034000, year: 2025, status: "Available", popularity: 81,
    image: img(15194845), engine: "1.0L TSI / 1.5L TSI", power: "Up to 148 bhp", torque: "Up to 250 Nm", mileage: "Up to 20.3 km/l (claimed)", efficiencyValue: 20.3,
    dimensions: "4541 × 1752 × 1507 mm", bootSpace: "521 L", safety: ["Up to 6 airbags", "Electronic stability control", "Tyre pressure monitoring"],
    highlights: ["Ventilated front seats on select trims", "10-inch infotainment", "High-speed stability"],
    description: "An elegant, spacious sedan for buyers who value clean design, turbocharged response and a composed ride.",
    tags: ["enthusiast"],
  },
  {
    slug: "tata-nexon", brand: "Tata Motors", model: "Nexon", bodyType: "SUV", fuel: "Petrol",
    transmission: "6-speed MT / AMT / 7-speed DCA", seats: 5, price: 800000, year: 2025, status: "Available", popularity: 97,
    image: img(13767773), engine: "1.2L turbo petrol / 1.5L diesel / CNG", power: "Up to 118.3 bhp", torque: "Up to 260 Nm", mileage: "Up to 24.1 km/l (claimed)", efficiencyValue: 24.1,
    dimensions: "3995 × 1804 × 1620 mm", bootSpace: "382 L", safety: ["6 airbags standard", "360-degree camera", "Blind-view monitor on select trims"],
    highlights: ["Twin-cylinder turbo CNG option", "10.25-inch digital displays", "Ventilated front seats"],
    description: "A versatile compact SUV with extensive powertrain choice, a strong equipment list and Indian-road-ready suspension.",
    tags: ["trending", "suv"], featured: true, offerCheck: true,
  },
  {
    slug: "tata-harrier", brand: "Tata Motors", model: "Harrier", bodyType: "SUV", fuel: "Diesel",
    transmission: "6-speed MT / 6-speed AT", seats: 5, price: 1549000, year: 2025, status: "Available", popularity: 90,
    image: img(11143602), engine: "2.0L Kryotec turbo diesel", power: "167.6 bhp", torque: "350 Nm", mileage: "Up to 16.8 km/l (claimed)", efficiencyValue: 16.8,
    dimensions: "4605 × 1922 × 1718 mm", bootSpace: "445 L", safety: ["Up to 7 airbags", "Level 2 ADAS", "360-degree camera"],
    highlights: ["OmegaArc architecture", "Panoramic sunroof", "Dual-zone automatic climate control"],
    description: "A bold five-seat SUV combining diesel torque, a spacious cabin and a comprehensive technology suite.",
    tags: ["trending", "suv"], featured: true,
  },
  {
    slug: "mahindra-scorpio-n", brand: "Mahindra", model: "Scorpio-N", bodyType: "SUV", fuel: "Diesel",
    transmission: "6-speed MT / 6-speed AT", seats: 7, price: 1399000, year: 2025, status: "Available", popularity: 95,
    image: img(29057945), gallery: [img(29057945), img(33983105)], engine: "2.0L turbo petrol / 2.2L diesel", power: "Up to 200 bhp", torque: "Up to 400 Nm", mileage: "Up to 15.4 km/l (indicative)", efficiencyValue: 15.4,
    dimensions: "4662 × 1917 × 1857 mm", bootSpace: "460 L (third row folded)", safety: ["Up to 6 airbags", "Electronic stability control", "Driver drowsiness detection"],
    highlights: ["Body-on-frame construction", "4XPLOR four-wheel drive option", "Sony 3D audio on select trims"],
    description: "A rugged three-row SUV with authentic off-road hardware and enough refinement for daily family use.",
    tags: ["trending", "suv"], featured: true,
  },
  {
    slug: "mahindra-xuv700", brand: "Mahindra", model: "XUV700", bodyType: "SUV", fuel: "Diesel",
    transmission: "6-speed MT / 6-speed AT", seats: 7, price: 1499000, year: 2025, status: "Available", popularity: 96,
    image: img(7402641), gallery: [img(7402641), img(20696776)], engine: "2.0L turbo petrol / 2.2L diesel", power: "Up to 197.3 bhp", torque: "Up to 450 Nm", mileage: "Up to 16.6 km/l (indicative)", efficiencyValue: 16.6,
    dimensions: "4695 × 1890 × 1755 mm", bootSpace: "Flexible three-row layout", safety: ["Up to 7 airbags", "Level 2 ADAS", "360-degree camera"],
    highlights: ["Dual 10.25-inch displays", "Adrenox connected technology", "All-wheel drive on select diesel trims"],
    description: "A technology-rich monocoque SUV offering strong performance, flexible seating and comprehensive driver assistance.",
    tags: ["trending", "suv"], featured: true,
  },
  {
    slug: "mahindra-thar", brand: "Mahindra", model: "Thar", bodyType: "SUV", fuel: "Diesel",
    transmission: "6-speed MT / 6-speed AT", seats: 4, price: 1135000, year: 2025, status: "Available", popularity: 92,
    image: img(8337436), gallery: [img(8337436), img(9550419)], engine: "1.5L / 2.2L diesel / 2.0L petrol", power: "Up to 150 bhp", torque: "Up to 320 Nm", mileage: "Up to 15.2 km/l (indicative)", efficiencyValue: 15.2,
    dimensions: "3985 × 1855 × 1844 mm", bootSpace: "Flexible rear luggage area", safety: ["Dual front airbags", "Electronic stability control", "Roll cage"],
    highlights: ["Shift-on-the-fly 4x4 on select trims", "Washable interior", "Factory hard-top option"],
    description: "An icon of accessible adventure, engineered around low-range four-wheel drive and open-air possibilities.",
    tags: ["trending", "suv", "enthusiast"],
  },
  {
    slug: "mahindra-xuv-3xo", brand: "Mahindra", model: "XUV 3XO", bodyType: "SUV", fuel: "Petrol",
    transmission: "6-speed MT / AT / AMT", seats: 5, price: 799000, year: 2025, status: "Available", popularity: 91,
    image: img(20696776), engine: "1.2L turbo petrol / 1.5L diesel", power: "Up to 128.7 bhp", torque: "Up to 300 Nm", mileage: "Up to 21.2 km/l (claimed)", efficiencyValue: 21.2,
    dimensions: "3990 × 1821 × 1647 mm", bootSpace: "364 L", safety: ["6 airbags standard", "Level 2 ADAS on select trims", "360-degree camera"],
    highlights: ["Panoramic sunroof", "Dual-zone climate control", "10.25-inch digital cockpit"],
    description: "A compact SUV that brings segment-surprising driver assistance, performance and cabin technology to the city.",
    tags: ["trending", "suv", "new"], featured: true,
  },
  {
    slug: "hyundai-creta", brand: "Hyundai", model: "Creta", bodyType: "SUV", fuel: "Petrol",
    transmission: "6-speed MT / IVT / AT / 7-speed DCT", seats: 5, price: 1111000, year: 2025, status: "Available", popularity: 99,
    image: img(30324869), engine: "1.5L petrol / turbo petrol / diesel", power: "Up to 157.6 bhp", torque: "Up to 253 Nm", mileage: "Up to 21.8 km/l (claimed)", efficiencyValue: 21.8,
    dimensions: "4330 × 1790 × 1635 mm", bootSpace: "433 L", safety: ["6 airbags standard", "Hyundai SmartSense Level 2 ADAS", "360-degree camera"],
    highlights: ["Dual 10.25-inch screens", "Panoramic sunroof", "Ventilated front seats"],
    description: "India's benchmark midsize SUV for breadth of choice, blending family-friendly comfort with an extensive feature list.",
    tags: ["trending", "suv"], featured: true, offerCheck: true,
  },
  {
    slug: "kia-seltos", brand: "Kia", model: "Seltos", bodyType: "SUV", fuel: "Petrol",
    transmission: "6-speed MT / IVT / AT / 7-speed DCT", seats: 5, price: 1130000, year: 2025, status: "Available", popularity: 94,
    image: img(13061032), gallery: [img(13061032), img(15970719), img(37815985)], engine: "1.5L petrol / turbo petrol / diesel", power: "Up to 157.8 bhp", torque: "Up to 253 Nm", mileage: "Up to 20.7 km/l (claimed)", efficiencyValue: 20.7,
    dimensions: "4365 × 1800 × 1645 mm", bootSpace: "433 L", safety: ["6 airbags standard", "Level 2 ADAS on select trims", "Blind-view monitor"],
    highlights: ["Dual-pane panoramic display", "Bose premium sound", "Traction and drive modes"],
    description: "A design-forward midsize SUV with a rich digital cabin and powertrain choices for commuters and enthusiasts alike.",
    tags: ["trending", "suv"], featured: true,
  },
  {
    slug: "toyota-fortuner", brand: "Toyota", model: "Fortuner", bodyType: "SUV", fuel: "Diesel",
    transmission: "6-speed MT / 6-speed AT", seats: 7, price: 3365000, year: 2025, status: "Available", popularity: 93,
    image: img(11143608), gallery: [img(11143608), img(11143602), img(32340203)], engine: "2.7L petrol / 2.8L turbo diesel", power: "Up to 201.2 bhp", torque: "Up to 500 Nm", mileage: "Up to 14.4 km/l (indicative)", efficiencyValue: 14.4,
    dimensions: "4795 × 1855 × 1835 mm", bootSpace: "296 L (all rows up)", safety: ["7 airbags", "Vehicle stability control", "Downhill assist control"],
    highlights: ["Ladder-frame durability", "Low-range four-wheel drive", "Strong nationwide support network"],
    description: "A full-size, go-anywhere SUV prized for durability, torque and confidence on demanding Indian road trips.",
    tags: ["trending", "suv"],
  },
  {
    slug: "maruti-suzuki-grand-vitara", brand: "Maruti Suzuki", model: "Grand Vitara", bodyType: "SUV", fuel: "Hybrid",
    transmission: "5-speed MT / 6-speed AT / e-CVT", seats: 5, price: 1099000, year: 2025, status: "Available", popularity: 88,
    image: img(17534546), engine: "1.5L mild hybrid / strong hybrid / CNG", power: "Up to 114.4 bhp combined", torque: "141 Nm (engine, strong hybrid)", mileage: "Up to 27.97 km/l (claimed)", efficiencyValue: 27.97,
    dimensions: "4345 × 1795 × 1645 mm", bootSpace: "Up to 373 L (variant dependent)", safety: ["6 airbags", "360-degree camera", "All-wheel disc brakes on hybrid"],
    highlights: ["Strong-hybrid self-charging system", "AllGrip all-wheel drive option", "Head-up display"],
    description: "A fuel-conscious family SUV offering mild-hybrid, strong-hybrid and all-wheel-drive routes through the range.",
    tags: ["suv", "hybrid"], offerCheck: true,
  },
  {
    slug: "toyota-innova-hycross", brand: "Toyota", model: "Innova Hycross", bodyType: "MPV", fuel: "Hybrid",
    transmission: "CVT / e-CVT", seats: 7, price: 1915000, year: 2025, status: "Available", popularity: 92,
    image: img(14825003), engine: "2.0L petrol / 2.0L strong hybrid", power: "Up to 183.7 bhp combined", torque: "188 Nm (engine)", mileage: "Up to 23.24 km/l (claimed)", efficiencyValue: 23.24,
    dimensions: "4755 × 1845 × 1795 mm", bootSpace: "Flexible three-row luggage area", safety: ["6 airbags", "Toyota Safety Sense ADAS", "360-degree camera"],
    highlights: ["Ottoman second-row seats on select trims", "Panoramic sunroof", "Monocoque ride comfort"],
    description: "A refined three-row family mover with limousine-like second-row comfort and a highly efficient hybrid option.",
    tags: ["trending", "hybrid"], featured: true,
  },
  {
    slug: "tata-nexon-ev", brand: "Tata Motors", model: "Nexon EV", bodyType: "SUV", fuel: "Electric",
    transmission: "Single-speed automatic", seats: 5, price: 1249000, year: 2025, status: "Available", popularity: 91,
    image: img(3846205), engine: "Permanent magnet synchronous motor", power: "Up to 143 bhp", torque: "215 Nm", mileage: "Up to 489 km claimed range", efficiencyValue: 489,
    dimensions: "3994 × 1811 × 1616 mm", bootSpace: "350 L", safety: ["6 airbags", "Electronic stability program", "360-degree camera"],
    highlights: ["30 and 45 kWh battery options", "Vehicle-to-load capability", "7.2 kW AC charging support"],
    description: "A compact electric SUV with two battery choices and practical charging features for urban and intercity use.",
    tags: ["electric", "trending", "suv"], featured: true,
  },
  {
    slug: "tata-punch-ev", brand: "Tata Motors", model: "Punch EV", bodyType: "SUV", fuel: "Electric",
    transmission: "Single-speed automatic", seats: 5, price: 999000, year: 2025, status: "Available", popularity: 85,
    image: img(20000977), engine: "Permanent magnet synchronous motor", power: "Up to 120.7 bhp", torque: "190 Nm", mileage: "Up to 421 km claimed range", efficiencyValue: 421,
    dimensions: "3857 × 1742 × 1633 mm", bootSpace: "366 L + frunk", safety: ["6 airbags standard", "Electronic stability program", "360-degree camera"],
    highlights: ["25 and 35 kWh battery options", "acti.ev architecture", "Multi-mode regenerative braking"],
    description: "A city-sized EV with useful ground clearance, two battery choices and a cabin designed around everyday practicality.",
    tags: ["electric", "suv", "budget"],
  },
  {
    slug: "mg-windsor-ev", brand: "MG Motor", model: "Windsor EV", bodyType: "MPV", fuel: "Electric",
    transmission: "Single-speed automatic", seats: 5, price: 1400000, year: 2025, status: "New launch", popularity: 90,
    image: img(9799740), engine: "Permanent magnet synchronous motor", power: "134 bhp", torque: "200 Nm", mileage: "Up to 449 km claimed range", efficiencyValue: 449,
    dimensions: "4295 × 1850 × 1677 mm", bootSpace: "604 L", safety: ["6 airbags", "Electronic stability control", "360-degree camera"],
    highlights: ["135-degree reclining rear seats", "15.6-inch central display", "Battery rental programme availability"],
    description: "A space-focused electric crossover whose lounge-like rear cabin and large boot prioritise family comfort.",
    tags: ["electric", "new"], featured: true, offerCheck: true,
  },
  {
    slug: "mahindra-be-6", brand: "Mahindra", model: "BE 6", bodyType: "SUV", fuel: "Electric",
    transmission: "Single-speed automatic", seats: 5, price: 1890000, year: 2025, status: "New launch", popularity: 94,
    image: img(35736778), engine: "INGLO rear-mounted electric motor", power: "Up to 282 bhp", torque: "380 Nm", mileage: "Up to 682 km claimed range", efficiencyValue: 682,
    dimensions: "4371 × 1907 × 1627 mm", bootSpace: "455 L + frunk", safety: ["Up to 7 airbags", "Level 2+ ADAS", "360-degree camera"],
    highlights: ["59 and 79 kWh battery options", "Rear-wheel drive", "Dual-screen cockpit"],
    description: "A dramatic born-electric coupe SUV pairing rear-wheel-drive performance with Mahindra's dedicated INGLO platform.",
    tags: ["electric", "new", "suv"], featured: true,
  },
  {
    slug: "mahindra-xev-9e", brand: "Mahindra", model: "XEV 9e", bodyType: "SUV", fuel: "Electric",
    transmission: "Single-speed automatic", seats: 5, price: 2190000, year: 2025, status: "New launch", popularity: 95,
    image: img(35736784), engine: "INGLO rear-mounted electric motor", power: "Up to 282 bhp", torque: "380 Nm", mileage: "Up to 656 km claimed range", efficiencyValue: 656,
    dimensions: "4789 × 1907 × 1694 mm", bootSpace: "663 L + frunk", safety: ["Up to 7 airbags", "Level 2+ ADAS", "Driver monitoring system"],
    highlights: ["Triple-screen dashboard", "59 and 79 kWh battery options", "16-speaker Harman Kardon audio"],
    description: "A flagship electric coupe SUV focused on long-distance range, immersive cabin technology and generous interior space.",
    tags: ["electric", "new", "suv"], featured: true,
  },
  {
    slug: "hyundai-creta-electric", brand: "Hyundai", model: "Creta Electric", bodyType: "SUV", fuel: "Electric",
    transmission: "Single-speed automatic", seats: 5, price: 1799000, year: 2025, status: "New launch", popularity: 93,
    image: img(17534546), engine: "Front-mounted permanent magnet motor", power: "Up to 169 bhp", torque: "255 Nm (indicative)", mileage: "Up to 473 km claimed range", efficiencyValue: 473,
    dimensions: "4340 × 1790 × 1655 mm", bootSpace: "433 L + frunk", safety: ["6 airbags", "Hyundai SmartSense ADAS", "360-degree camera"],
    highlights: ["42 and 51.4 kWh battery options", "Vehicle-to-load capability", "Active air flaps"],
    description: "A familiar family-SUV package re-engineered for electric driving, with two battery sizes and connected technology.",
    tags: ["electric", "new", "suv"], featured: true,
  },
  {
    slug: "bmw-3-series", brand: "BMW India", model: "3 Series", bodyType: "Sedan", fuel: "Petrol",
    transmission: "8-speed automatic", seats: 5, price: 6400000, year: 2025, status: "Available", popularity: 79,
    image: img(35493172), gallery: [img(35493172), img(31983216), img(28522338)], engine: "2.0L turbo petrol / diesel", power: "Up to 255 bhp", torque: "Up to 400 Nm", mileage: "Up to 19.6 km/l (claimed)", efficiencyValue: 19.6,
    dimensions: "4713 × 1827 × 1440 mm", bootSpace: "480 L", safety: ["6 airbags", "Dynamic stability control", "Attentiveness assistance"],
    highlights: ["Long-wheelbase rear comfort", "Curved digital display", "Rear-wheel-drive balance"],
    description: "A sport-luxury sedan with precise dynamics and, in long-wheelbase form, an unusually generous Indian rear cabin.",
    tags: ["luxury"],
  },
  {
    slug: "mercedes-benz-c-class", brand: "Mercedes-Benz India", model: "C-Class", bodyType: "Sedan", fuel: "Petrol",
    transmission: "9-speed automatic", seats: 5, price: 6100000, year: 2025, status: "Available", popularity: 80,
    image: img(16284837), gallery: [img(16284837), img(27019870)], engine: "1.5L mild-hybrid petrol / 2.0L diesel", power: "Up to 201 bhp", torque: "Up to 440 Nm", mileage: "Up to 23 km/l (claimed, diesel)", efficiencyValue: 23,
    dimensions: "4751 × 1820 × 1437 mm", bootSpace: "455 L", safety: ["7 airbags", "Active brake assist", "Blind spot assist"],
    highlights: ["Portrait MBUX display", "Mild-hybrid assistance", "Burmester audio availability"],
    description: "A technology-led luxury sedan with elegant surfacing, mild-hybrid refinement and a meticulously detailed cabin.",
    tags: ["luxury"],
  },
  {
    slug: "audi-q3", brand: "Audi India", model: "Q3", bodyType: "SUV", fuel: "Petrol",
    transmission: "7-speed S tronic", seats: 5, price: 4600000, year: 2025, status: "Available", popularity: 77,
    image: img(31928397), gallery: [img(31928397), img(13550778)], engine: "2.0L TFSI turbo petrol", power: "187.7 bhp", torque: "320 Nm", mileage: "Up to 14.9 km/l (claimed)", efficiencyValue: 14.9,
    dimensions: "4482 × 1849 × 1607 mm", bootSpace: "530 L", safety: ["6 airbags", "Quattro traction management", "Parking aid plus"],
    highlights: ["Quattro all-wheel drive", "Audi virtual cockpit", "Panoramic glass sunroof"],
    description: "A compact luxury SUV with sure-footed quattro traction, restrained design and a practical, beautifully finished cabin.",
    tags: ["luxury", "suv"],
  },
  {
    slug: "renault-kiger", brand: "Renault", model: "Kiger", bodyType: "SUV", fuel: "Petrol",
    transmission: "5-speed MT / AMT / CVT", seats: 5, price: 610000, year: 2025, status: "Available", popularity: 74,
    image: img(16039981), engine: "1.0L naturally aspirated / turbo petrol", power: "Up to 98.6 bhp", torque: "Up to 160 Nm", mileage: "Up to 20.5 km/l (claimed)", efficiencyValue: 20.5,
    dimensions: "3991 × 1750 × 1605 mm", bootSpace: "405 L", safety: ["Up to 6 airbags", "Electronic stability program", "Hill-start assist"],
    highlights: ["Large boot for the segment", "Wireless smartphone connectivity", "Turbo-CVT combination"],
    description: "A value-led compact SUV with expressive styling, a useful boot and an efficient turbocharged option.",
    tags: ["budget", "suv"], offerCheck: true,
  },
  {
    slug: "tata-sierra", brand: "Tata Motors", model: "Sierra", bodyType: "SUV", fuel: "Electric",
    transmission: "Single-speed automatic (expected)", seats: 5, price: 1800000, year: 2026, status: "Upcoming", popularity: 96,
    image: img(4756885), engine: "Born-electric powertrain (expected)", power: "To be officially confirmed", torque: "To be officially confirmed", mileage: "Range to be officially confirmed", efficiencyValue: 0,
    dimensions: "Production dimensions awaited", bootSpace: "To be announced", safety: ["Production safety equipment awaited", "ADAS expected on select trims"],
    highlights: ["Distinctive glasshouse-inspired design", "Dedicated electric architecture expected", "Production details pending homologation"],
    description: "An anticipated revival of an evocative Indian nameplate. Final pricing, range and equipment remain subject to Tata Motors' official announcement.",
    tags: ["electric", "upcoming", "suv"],
  },
  {
    slug: "renault-duster", brand: "Renault", model: "Duster", bodyType: "SUV", fuel: "Hybrid",
    transmission: "Transmission details awaited", seats: 5, price: 1100000, year: 2026, status: "Upcoming", popularity: 89,
    image: img(39605386), engine: "India powertrain line-up awaited", power: "To be officially confirmed", torque: "To be officially confirmed", mileage: "Efficiency to be officially confirmed", efficiencyValue: 0,
    dimensions: "India specifications awaited", bootSpace: "To be announced", safety: ["Production safety equipment awaited", "Driver assistance specification pending"],
    highlights: ["New-generation India return anticipated", "Adventure-oriented design direction", "Official launch specifications pending"],
    description: "The anticipated return of Renault's trailblazing Indian SUV. All figures shown here are planning estimates, not confirmed launch specifications.",
    tags: ["upcoming", "suv"],
  },
];

export const cars = fallbackCars;
export const brands = Array.from(new Set(cars.map((car) => car.brand))).sort();
export const bodyTypes = Array.from(new Set(cars.map((car) => car.bodyType))).sort();
export const fuelTypes = Array.from(new Set(cars.map((car) => car.fuel))).sort();
export const transmissions = ["Manual", "Automatic", "AMT", "CVT / IVT", "DCT / DSG"];

export function getCar(slug, list = cars) {
  return list.find((car) => car.slug === slug);
}

export function getSimilarCars(car, limit = 3, list = cars) {
  return list
    .filter((candidate) => candidate.slug !== car.slug)
    .map((candidate) => ({
      candidate,
      score:
        (candidate.bodyType === car.bodyType ? 4 : 0) +
        (candidate.fuel === car.fuel ? 3 : 0) +
        (Math.abs(candidate.price - car.price) <= car.price * 0.3 ? 2 : 0) +
        (candidate.brand === car.brand ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || b.candidate.popularity - a.candidate.popularity)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export { formatINR, formatLakh, fullName };
