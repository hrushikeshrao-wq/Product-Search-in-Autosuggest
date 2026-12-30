/* Product Search index used by autosuggest.
   Only families with enabled: true are queried — the same scope as the
   live Product Search families (~85). Queries that miss this index return
   no product group. */
window.ThomasCatalog = (() => {
  const families = [
    { id: "bearings", label: "Bearings", enabled: true },
    { id: "valves", label: "Valves", enabled: true },
    { id: "pumps", label: "Hydraulic Pumps", enabled: true },
    { id: "motors", label: "Electric Motors", enabled: true },
    { id: "seals", label: "Seals", enabled: true },
    { id: "fasteners", label: "Fasteners", enabled: true },
    { id: "gears", label: "Gears", enabled: true },
    { id: "filters", label: "Filters", enabled: true },
    { id: "packaging", label: "Packaging", enabled: false },
    { id: "carts", label: "Material Handling Carts", enabled: false },
  ];

  const familyById = Object.fromEntries(families.map((f) => [f.id, f]));

  const companies = [
    { id: "bmc", label: "Bearings Manufacturing Co.", location: "Strongsville, OH", role: "Manufacturer", families: ["bearings"], about: "Manufacturer of ball, thrust, and special bearings for OEM and MRO buyers.", mark: "BMC" },
    { id: "bis", label: "Bearings Incorporated-South", location: "Oak Creek, WI", role: "Distributor", families: ["bearings"], about: "Distributor of ball, roller, and mounted bearings.", mark: "building" },
    { id: "ast", label: "AST Bearings", location: "Montville, NJ", role: "Manufacturer", families: ["bearings"], about: "Ball, roller, and needle bearings for OEM and MRO buyers." },
    { id: "emerson", label: "Emerson Bearing Co.", location: "Boston, MA", role: "Distributor", families: ["bearings"], about: "Metric and inch bearings with same-day shipment on stock sizes." },
    { id: "rbc", label: "RBC Bearings", location: "Oxford, CT", role: "Manufacturer", families: ["bearings"], about: "Aerospace and industrial plain, roller, and mounted bearings." },
    { id: "ntn", label: "NTN Bearing Corporation", location: "Mount Prospect, IL", role: "Manufacturer", families: ["bearings"], about: "Precision ball and roller bearings manufactured in North America." },
    { id: "dodge", label: "Dodge Industrial", location: "Greenville, SC", role: "Manufacturer", families: ["bearings"], about: "Mounted bearings, pillow blocks, and power-transmission products." },
    { id: "ntn-america", label: "NTN Bearing Corp. of America", location: "Mount Prospect, IL 60056", role: "Manufacturer", families: ["bearings"], about: "Manufacturer of bearings including radial, angular, and thrust ball bearings." },
    { id: "tok", label: "TOK America, Inc.", location: "Irvine, CA 92618", role: "Manufacturer", families: ["bearings"], about: "Manufacturer of ball bearings, one-way clutches, and motion-control parts." },
    { id: "stafford", label: "Stafford Manufacturing Corp.", location: "Wilmington, MA 01887", role: "Manufacturer", families: ["bearings"], about: "Manufacturer of thrust bearings, shaft collars, and couplings." },
    { id: "bspa", label: "Bearing Service Co. of PA", location: "Pittsburgh, PA 15238", role: "Custom Manufacturer", families: ["bearings"], about: "Custom manufacturer of specialty ball bearings and guide-body roller assemblies." },
    { id: "diamond", label: "Diamond Needle Corp.", location: "Carlstadt, NJ 07072", role: "Distributor", families: ["bearings"], about: "Distributor of ball bearings and sewing-industry machine parts." },
    { id: "suncor", label: "Suncor Stainless, Inc.", location: "Plymouth, MA 02360", role: "Manufacturer", families: ["bearings"], about: "Manufacturer of 316 stainless steel rope sheave bearings." },
    { id: "parker", label: "Parker Hannifin", location: "Cleveland, OH", families: ["valves", "pumps", "seals"], about: "Motion and control components, including valves and hydraulic pumps." },
    { id: "rexroth", label: "Bosch Rexroth", location: "Charlotte, NC", families: ["pumps", "valves", "motors"], about: "Industrial hydraulics: piston pumps, valves, and drive motors." },
    { id: "swagelok", label: "Swagelok Company", location: "Solon, OH", families: ["valves", "fittings"], about: "Fluid-system fittings and valves for process and industrial plants." },
    { id: "centec", label: "Centec LLC", location: "Fairfield, NJ", families: ["pumps"], about: "Hydraulic piston pumps and compact high-pressure pump packages." },
    { id: "kamal", label: "Kamal Industries", location: "Elk Grove Village, IL", families: ["packaging", "carts"], about: "Spring-loaded library carts, frozen food packaging fixtures, and custom fabricated assemblies." },
  ];

  const products = [
    p("6205-2rs", "6205-2RS Deep Groove Ball Bearing", "bearings", "ast", "ball", "25 mm bore · Sealed · Chrome steel", "ball bearing deep groove 6205 sealed", [["Type", "Deep groove ball"], ["Bore", "25 mm"], ["Outside diameter", "52 mm"], ["Width", "15 mm"], ["Seal", "2RS contact seal"], ["Material", "52100 chrome steel"]]),
    p("6204-zz", "6204-ZZ Deep Groove Ball Bearing", "bearings", "emerson", "ball", "20 mm bore · Shielded · Chrome steel", "ball bearing deep groove 6204 shielded", [["Type", "Deep groove ball"], ["Bore", "20 mm"], ["Outside diameter", "47 mm"], ["Width", "14 mm"], ["Seal", "ZZ metal shield"], ["Material", "52100 chrome steel"]]),
    p("6001-2rs", "6001-2RS Miniature Ball Bearing", "bearings", "ntn", "ball", "12 mm bore · Sealed · Chrome steel", "miniature ball bearing 6001", [["Type", "Deep groove ball"], ["Bore", "12 mm"], ["Outside diameter", "28 mm"], ["Width", "8 mm"], ["Seal", "2RS contact seal"], ["Material", "52100 chrome steel"]]),
    p("nu206", "NU206 Cylindrical Roller Bearing", "bearings", "ast", "roller", "30 mm bore · Open · High radial load", "roller bearing cylindrical nu206", [["Type", "Cylindrical roller"], ["Bore", "30 mm"], ["Outside diameter", "62 mm"], ["Width", "16 mm"], ["Seal", "Open"], ["Material", "52100 chrome steel"]]),
    p("22210", "22210 Spherical Roller Bearing", "bearings", "rbc", "roller", "50 mm bore · Self-aligning", "spherical roller bearing 22210", [["Type", "Spherical roller"], ["Bore", "50 mm"], ["Outside diameter", "90 mm"], ["Width", "23 mm"], ["Seal", "Open"], ["Material", "Case-hardened steel"]]),
    p("hk2016", "HK2016 Needle Roller Bearing", "bearings", "ntn", "needle", "20 mm bore · Drawn cup", "needle roller bearing hk2016", [["Type", "Needle roller"], ["Bore", "20 mm"], ["Outside diameter", "26 mm"], ["Width", "16 mm"], ["Seal", "Open"], ["Material", "Bearing steel"]]),
    p("51105", "51105 Thrust Ball Bearing", "bearings", "emerson", "thrust", "25 mm bore · Axial load", "thrust ball bearing 51105", [["Type", "Thrust ball"], ["Bore", "25 mm"], ["Outside diameter", "42 mm"], ["Width", "11 mm"], ["Seal", "Open"], ["Material", "52100 chrome steel"]]),
    p("thrust-ball", "Thrust ball bearings", "bearings", "bmc", "thrust", "Single direction · 51100 series", "bearings ball thrust single direction 51100", [["Type", "Thrust ball"], ["Series", "51100"], ["Direction", "Single"], ["Seal", "Open"], ["Material", "52100 chrome steel"]]),
    p("double-thrust", "Double direction thrust bearings", "bearings", "bmc", "thrust", "Steel, sealed and open", "bearings ball thrust double direction sealed", [["Type", "Thrust ball"], ["Direction", "Double"], ["Seal", "Sealed and open"], ["Material", "Bearing steel"]]),
    p("angular-7200", "Angular contact ball bearings", "bearings", "bis", "ball", "Single and paired, 7200 series", "bearings ball thrust angular contact 7200", [["Type", "Angular contact ball"], ["Series", "7200"], ["Arrangement", "Single and paired"], ["Material", "52100 chrome steel"]]),
    p("pillow-block", "Pillow block bearings", "bearings", "dodge", "pillow", "Cast iron and stainless housings", "bearings ball thrust pillow block mounted housing", [["Type", "Pillow block"], ["Housing", "Cast iron and stainless"], ["Lock", "Set screw"], ["Seal", "Contact seal"]]),
    p("ucp205", "UCP205-16 Pillow Block Bearing", "bearings", "dodge", "pillow", '1" bore · Set screw · Cast housing', "pillow block mounted bearing ucp205", [["Type", "Pillow block"], ["Bore", '1"'], ["Housing", "Cast iron"], ["Lock", "Set screw"], ["Seal", "Contact seal"], ["Material", "Chrome steel insert"]]),
    p("ge20es", "GE20ES Spherical Plain Bearing", "bearings", "rbc", "spherical", "20 mm bore · Steel on steel", "spherical plain bearing ge20es", [["Type", "Spherical plain"], ["Bore", "20 mm"], ["Outside diameter", "35 mm"], ["Width", "16 mm"], ["Seal", "Open"], ["Material", "Steel on steel"]]),
    p("6206-open", "6206 Open Deep Groove Ball Bearing", "bearings", "ntn", "ball", "30 mm bore · Open · High speed", "ball bearing 6206 open", [["Type", "Deep groove ball"], ["Bore", "30 mm"], ["Outside diameter", "62 mm"], ["Width", "16 mm"], ["Seal", "Open"], ["Material", "52100 chrome steel"]]),
    p("nfl207", "NFL207 Flanged Ball Bearing", "bearings", "ast", "ball", "35 mm bore · Flanged · Sealed", "flanged ball bearing nfl207", [["Type", "Flanged ball"], ["Bore", "35 mm"], ["Outside diameter", "72 mm"], ["Width", "17 mm"], ["Seal", "Contact seal"], ["Material", "Chrome steel"]]),
    p("natv12", "NATV12 Yoke Roller Bearing", "bearings", "rbc", "roller", "12 mm bore · Full complement", "yoke roller cam follower natv12", [["Type", "Yoke roller"], ["Bore", "12 mm"], ["Outside diameter", "32 mm"], ["Width", "14 mm"], ["Seal", "Lip seal"], ["Material", "Bearing steel"]]),

    p("bv-1-4", '1/4" NPT Brass Ball Valve', "valves", "swagelok", "valve", '1/4" NPT · Brass · 1,000 psi', "ball valve brass npt quarter", [["Type", "Ball"], ["Port size", '1/4"'], ["Connection", "NPT"], ["Body material", "Brass"], ["Pressure", "1,000 psi"], ["Media", "Air, water, oil"]]),
    p("gv-ss-1", '1" Stainless Gate Valve', "valves", "parker", "valve", '1" NPT · 316 stainless · Steam', "gate valve stainless", [["Type", "Gate"], ["Port size", '1"'], ["Connection", "NPT"], ["Body material", "316 stainless"], ["Pressure", "800 psi"], ["Media", "Steam, water"]]),
    p("nv-18", '1/8" Needle Valve', "valves", "swagelok", "valve", '1/8" NPT · Stainless · Metering', "needle valve metering", [["Type", "Needle"], ["Port size", '1/8"'], ["Connection", "NPT"], ["Body material", "316 stainless"], ["Pressure", "5,000 psi"], ["Media", "Gas, oil"]]),

    p("a10vso", "A10VSO Variable Piston Pump", "pumps", "rexroth", "pump", "Axial piston · Variable displacement", "hydraulic piston pump axial variable", [["Type", "Axial piston"], ["Displacement", "45 cc"], ["Pressure", "4,000 psi"], ["Control", "Pressure compensated"], ["Mount", "SAE"], ["Fluid", "Hydraulic oil"]]),
    p("pvp16", "PVP16 Variable Piston Pump", "pumps", "parker", "pump", "Compact · Pressure compensated", "hydraulic piston pump compact", [["Type", "Axial piston"], ["Displacement", "16 cc"], ["Pressure", "3,600 psi"], ["Control", "Load sense"], ["Mount", "SAE A"], ["Fluid", "Hydraulic oil"]]),
    p("rp400", "RP-400 Radial Piston Pump", "pumps", "centec", "pump", "High pressure · Compact radial", "radial piston pump rp-400", [["Type", "Radial piston"], ["Displacement", "4 cc"], ["Pressure", "10,000 psi"], ["Control", "Fixed"], ["Mount", "Flange"], ["Fluid", "Hydraulic oil"]]),

    p("tok-6205", "C-52-CHC25 Ceramic Ball Bearing", "bearings", "tok", "ball", "C-Series ceramic ball bearing. JIS 6205 equivalent. Zirconia races and balls, PTFE retainer.", "c-series ceramic ball bearing jis 6205", [["Type", "Ceramic ball"], ["Bore", "25 mm"], ["Outside diameter", "52 mm"], ["Width", "15 mm"], ["Part", "C-52-CHC25"]], "img/thomas/tok-ch-2.webp"),
    p("tok-6204", "C-47-CHC20 Ceramic Ball Bearing", "bearings", "tok", "ball", "C-Series ceramic ball bearing. JIS 6204 equivalent. Zirconia races and balls, PTFE retainer.", "c-series ceramic ball bearing jis 6204", [["Type", "Ceramic ball"], ["Bore", "20 mm"], ["Outside diameter", "47 mm"], ["Width", "14 mm"], ["Part", "C-47-CHC20"]], "img/thomas/tok-ch-2.webp"),
    p("tok-6206", "C-62-CHC30 Ceramic Ball Bearing", "bearings", "tok", "ball", "C-Series ceramic ball bearing. JIS 6206 equivalent. Zirconia races and balls, PTFE retainer.", "c-series ceramic ball bearing jis 6206", [["Type", "Ceramic ball"], ["Bore", "30 mm"], ["Outside diameter", "62 mm"], ["Width", "16 mm"], ["Part", "C-62-CHC30"]], "img/thomas/tok-ch-2.webp"),
    p("tok-6000", "C-26-CHC10 Ceramic Ball Bearing", "bearings", "tok", "ball", "C-Series ceramic ball bearing. JIS 6000 equivalent. Zirconia races and balls, PTFE retainer.", "c-series ceramic ball bearing jis 6000", [["Type", "Ceramic ball"], ["Bore", "10 mm"], ["Outside diameter", "26 mm"], ["Width", "8 mm"], ["Part", "C-26-CHC10"]], "img/thomas/tok-ch-2.webp"),
    p("tok-6001", "C-28-CHC12 Ceramic Ball Bearing", "bearings", "tok", "ball", "C-Series ceramic ball bearing. JIS 6001 equivalent. Zirconia races and balls, PTFE retainer.", "c-series ceramic ball bearing jis 6001", [["Type", "Ceramic ball"], ["Bore", "12 mm"], ["Outside diameter", "28 mm"], ["Width", "8 mm"], ["Part", "C-28-CHC12"]], "img/thomas/tok-ch-2.webp"),
    p("bspa-specialty", "Specialty Ball Bearings", "bearings", "bspa", "ball", "Custom specialty ball bearings. Outside diameter 0 to 60 in. Case-carburized or through-hardened steel.", "specialty ball bearings bearing service", [["Type", "Specialty ball"], ["Outside diameter", "0 to 60 in"], ["Material", "Case carburized steel"]], ""),
    p("suncor-pullpro", "PullPro Rope Sheave Bearing S0415-1207", "bearings", "suncor", "ball", "316 stainless sheave with a 440C ball bearing. Rope size 3/8 to 7/16 in.", "pullpro rope sheave bearing s0415-1207", [["Type", "Sheave bearing"], ["Rope size", "3/8–7/16 in"], ["Bore", "0.25 in"], ["WLL", "1,000 lb"]], "img/thomas/suncor-pullpro.jpg"),
    p("suncor-1310", "PullPro Rope Sheave Bearing S0415-1310", "bearings", "suncor", "ball", "316 stainless sheave with a 440C ball bearing. Rope size 1/2 in.", "pullpro rope sheave bearing s0415-1310", [["Type", "Sheave bearing"], ["Rope size", "1/2 in"], ["Bore", "0.38 in"], ["WLL", "1,500 lb"]], "img/thomas/suncor-pullpro.jpg"),
    p("stafford-thrust-quarter", "Thrust Bearing 42L004", "bearings", "stafford", "thrust", "1/4 in steel thrust bearing with a nylon ball retainer for high-load, low-speed use.", "stafford thrust bearing 42l004", [["Type", "Thrust"], ["Part", "42L004"], ["Bore", "1/4 in"], ["Outside diameter", "0.563 in"], ["Width", "0.193 in"]], "img/thomas/stafford-steel.jpg"),
    p("stafford-thrust-half", "Thrust Bearing 42S008", "bearings", "stafford", "thrust", "1/2 in stainless steel thrust bearing with a nylon ball retainer.", "stafford thrust bearing 42s008", [["Type", "Thrust"], ["Part", "42S008"], ["Bore", "1/2 in"], ["Outside diameter", "0.938 in"], ["Width", "0.249 in"]], "img/thomas/stafford-ss.jpg"),
    p("stafford-thrust-one", "Thrust Bearing, 1 in Bore", "bearings", "stafford", "thrust", "1 in steel-plain thrust bearing with a nylon ball retainer.", "stafford thrust bearing 1 in", [["Type", "Thrust"], ["Bore", "1 in"], ["Outside diameter", "1.625 in"], ["Width", "0.437 in"], ["Material", "Steel-plain"]], "img/thomas/stafford-line.jpg"),
    p("ntn-safd", "SAFD22510 Split Pillow Block", "bearings", "ntn-america", "pillow", "Ductile iron split pillow block for a 22210 spherical roller bearing. 2-bolt housing.", "ntn safd22510 pillow block", [["Type", "Pillow block"], ["Bore", "1.6875 in"], ["Housing", "Ductile iron"], ["Bearing", "22210EAKW33"]], "img/thomas/ntn-safd.png"),
  ];

  const categories = [
    { label: "Bearings", count: 4812, familyId: "bearings" },
    { label: "Bearings one-way", count: 96, familyId: "bearings" },
    { label: "Special ball bearings", count: 140, familyId: "bearings" },
    { label: "Ball Bearings", count: 1240, familyId: "bearings" },
    { label: "Roller Bearings", count: 860, familyId: "bearings" },
    { label: "Needle Bearings", count: 305, familyId: "bearings" },
    { label: "Pillow Block Bearings", count: 410, familyId: "bearings" },
    { label: "Thrust Bearings", count: 188, familyId: "bearings" },
    { label: "Valves", count: 5100, familyId: "valves" },
    { label: "Ball Valves", count: 1640, familyId: "valves" },
    { label: "Hydraulic Pumps", count: 763, familyId: "pumps" },
    { label: "Piston Pumps", count: 486, familyId: "pumps" },
    { label: "Electric Motors", count: 2204, familyId: "motors" },
    { label: "Seals & Gaskets", count: 980, familyId: "seals" },
    { label: "Fasteners", count: 6400, familyId: "fasteners" },
    { label: "Gears", count: 740, familyId: "gears" },
    { label: "Industrial Filters", count: 890, familyId: "filters" },
    { label: "Die-Cut Components for Automotive Fuel Systems", count: 156, familyId: null },
    { label: "Stainless Steel Drain Pans", count: 89, familyId: null },
    { label: "Frozen Food Packaging", count: 210, familyId: "packaging" },
    { label: "Spring-Loaded Library Carts", count: 46, familyId: "carts" },
    { label: "cGMP Certified Private Label Collagen Protein", count: 18, familyId: "packaging" },
    { label: "Anti-Fracture Flooring Membranes", count: 32, familyId: null },
    { label: "Shape Memory Polymer Resin", count: 14, familyId: null },
  ];

  const popular = [
    "Bearings",
    "Ball Bearings",
    "Roller Bearings",
    "Pillow Block Bearings",
    "Die-Cut Components for Automotive Fuel Systems",
    "Stainless Steel Drain Pans",
    "Zinc-Plated Washers for Outdoor Industrial Applications",
    "Flexible Foam Components for Vibration Dampening",
    "Spring-Loaded Library Carts",
    "Frozen Food Packaging",
    "cGMP Certified Private Label Collagen Protein",
    "Anti-Fracture Flooring Membranes",
  ];

  const relatedTerms = [
    "bearings",
    "ball bearings",
    "roller bearings",
    "needle bearings",
    "pillow block bearings",
    "thrust bearings",
    "flanged bearings",
    "mounted bearings",
    "ball valves",
    "gate valves",
    "needle valves",
    "hydraulic pumps",
    "piston pumps",
    "gear pumps",
    "axial piston pumps",
    "library carts",
    "frozen food packaging",
    "die-cut components",
  ];

  function p(id, name, familyId, supplierId, kind, summary, keywords, specs, image) {
    const supplier = companies.find((c) => c.id === supplierId);
    return {
      id,
      name,
      familyId,
      supplierId,
      supplier: supplier ? supplier.label : supplierId,
      location: supplier ? supplier.location : "",
      role: supplier?.role || "Manufacturer",
      kind,
      summary,
      keywords,
      specs,
      image: image || "",
    };
  }

  function norm(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[“”"]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokens(query) {
    return norm(query).split(" ").filter((token) => token.length >= 2);
  }

  function haystack(parts) {
    return norm(parts.filter(Boolean).join(" "));
  }

  function wordVariants(word) {
    const variants = [word];
    if (word.endsWith("s") && word.length > 3) variants.push(word.slice(0, -1));
    if (word.endsWith("ing") && word.length > 5) variants.push(word.slice(0, -3));
    return variants;
  }

  function tokenHits(query, text) {
    const q = norm(query);
    const words = tokens(query);
    const target = norm(text);
    if (!q || !target) return false;
    if (target.includes(q)) return true;
    const singular = q.endsWith("s") ? q.slice(0, -1) : "";
    if (singular.length >= 3 && target.includes(singular)) return true;
    if (!words.length) return false;
    const targetWords = target.split(" ");
    return words.every((word) =>
      wordVariants(word).some((variant) =>
        targetWords.some((tw) => tw.startsWith(variant) || tw.includes(variant))
      )
    );
  }

  function enabledProducts() {
    return products.filter((item) => familyById[item.familyId]?.enabled);
  }

  const featured = ["6205-2rs", "6204-zz", "nu206", "ucp205", "bv-1-4", "a10vso"];

  function featureRank(id) {
    const index = featured.indexOf(id);
    return index === -1 ? 99 : index;
  }

  function matchProducts(query) {
    const started = performance.now();
    const q = norm(query);
    if (q.length < 2) {
      return { items: [], latencyMs: performance.now() - started, family: null };
    }
    const items = enabledProducts()
      .map((item) => {
        const family = familyById[item.familyId];
        const text = haystack([item.name, item.summary, item.keywords, item.supplier, family?.label]);
        if (!tokenHits(q, text)) return null;
        let score = 0;
        if (norm(item.name).startsWith(q)) score += 50;
        if (norm(family.label) === q || norm(family.label).startsWith(q)) score += 30;
        if (text.includes(q)) score += 20;
        return { item, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || featureRank(a.item.id) - featureRank(b.item.id) || a.item.name.localeCompare(b.item.name))
      .map((row) => row.item);

    const family = dominantFamily(items);
    return { items, latencyMs: Math.round((performance.now() - started) * 100) / 100, family };
  }

  function dominantFamily(items) {
    const counts = {};
    items.forEach((item) => {
      counts[item.familyId] = (counts[item.familyId] || 0) + 1;
    });
    const id = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return id ? familyById[id] : null;
  }

  /* Product groups shown in the autosuggest preview. Only enabled families
     are included. A refinement with an empty list hides the Products pane. */
  const previewLines = [
    { id: "thrust-ball", refinement: "bearings-ball-thrust", name: "Thrust ball bearings", summary: "Single direction · 51100 series", suppliers: 187, icon: "gear", familyId: "bearings" },
    { id: "double-thrust", refinement: "bearings-ball-thrust", name: "Double direction thrust bearings", summary: "Steel, sealed and open", suppliers: 94, icon: "target", familyId: "bearings" },
    { id: "angular-7200", refinement: "bearings-ball-thrust", name: "Angular contact ball bearings", summary: "Single and paired, 7200 series", suppliers: 142, icon: "refresh", familyId: "bearings" },
    { id: "pillow-block", refinement: "bearings-ball-thrust", name: "Pillow block bearings", summary: "Cast iron and stainless housings", suppliers: 236, icon: "cube", familyId: "bearings" },
    { id: "angular-7200", refinement: "bearings-ball", name: "Angular contact ball bearings", summary: "Single and paired, 7200 series", suppliers: 142, icon: "refresh", familyId: "bearings" },
    { id: "6205-2rs", refinement: "bearings-ball", name: "Deep groove ball bearings", summary: "Sealed and shielded, 6200 series", suppliers: 318, icon: "target", familyId: "bearings" },
    { id: "nfl207", refinement: "bearings-ball", name: "Flanged ball bearings", summary: "Miniature and inch series", suppliers: 86, icon: "gear", familyId: "bearings" },
    { id: "6001-2rs", refinement: "bearings-ball", name: "Special ball bearings", summary: "Corrosion-resistant and miniature", suppliers: 54, icon: "cube", familyId: "bearings" },
    { id: "bv-1-4", refinement: "ball-valves", name: "Brass ball valves", summary: "NPT · brass · 1,000 psi", suppliers: 128, icon: "gear", familyId: "valves" },
    { id: "gv-ss-1", refinement: "gate-valves", name: "Stainless gate valves", summary: "316 stainless · steam and water", suppliers: 96, icon: "target", familyId: "valves" },
    { id: "nv-18", refinement: "needle-valves", name: "Metering needle valves", summary: "Stainless · high pressure", suppliers: 74, icon: "refresh", familyId: "valves" },
    { id: "a10vso", refinement: "hydraulic-pumps", name: "Variable piston pumps", summary: "Axial piston · pressure compensated", suppliers: 64, icon: "gear", familyId: "pumps" },
    { id: "pvp16", refinement: "piston-pumps", name: "Compact piston pumps", summary: "Load sense · SAE mount", suppliers: 41, icon: "target", familyId: "pumps" },
    { id: "rp400", refinement: "hydraulic-pumps", name: "Radial piston pumps", summary: "High pressure · compact radial", suppliers: 28, icon: "cube", familyId: "pumps" },
  ];

  const curatedRefinements = [
    { id: "bearings-distributor", label: "bearings distributor", productTotal: 0 },
    { id: "bearings-ball", label: "bearings: ball", productTotal: 612 },
    { id: "bearings-ball-thrust", label: "bearings: ball, thrust", productTotal: 248 },
    { id: "ball-valves", label: "ball valves", productTotal: 1640 },
    { id: "gate-valves", label: "gate valves", productTotal: 420 },
    { id: "needle-valves", label: "needle valves", productTotal: 210 },
    { id: "hydraulic-pumps", label: "hydraulic pumps", productTotal: 763 },
    { id: "piston-pumps", label: "piston pumps", productTotal: 486 },
  ];

  function showRefinement(query, label) {
    const q = norm(query);
    const n = norm(label);
    if (!q || !n) return false;
    if (n.startsWith(q)) return true;
    const words = tokens(q);
    return words.length > 0 && words.every((word) => wordVariants(word).some((variant) => n.includes(variant)));
  }

  const subcategorySets = {
    "bearings-ball": [
      { id: "deep-groove", label: "Deep groove ball", productIds: ["tok-6205", "tok-6204", "tok-6206"] },
      { id: "angular", label: "Angular contact", productIds: ["bspa-specialty"] },
      { id: "miniature", label: "Miniature", productIds: ["tok-6000", "tok-6001"] },
      { id: "flanged", label: "Flanged", productIds: ["suncor-pullpro", "suncor-1310"] },
    ],
    "bearings-ball-thrust": [
      { id: "single-thrust", label: "Single direction thrust", productIds: ["stafford-thrust-quarter", "stafford-thrust-half"] },
      { id: "double-thrust", label: "Double direction thrust", productIds: ["stafford-thrust-one"] },
      { id: "pillow", label: "Pillow block", productIds: ["ntn-safd"] },
    ],
  };

  function subcategoriesFor(refinementId) {
    return (subcategorySets[refinementId] || [])
      .map((sub) => ({
        id: `${refinementId}:${sub.id}`,
        label: sub.label,
        products: sub.productIds.map((id) => products.find((item) => item.id === id)).filter(Boolean),
      }))
      .filter((sub) => sub.products.length);
  }

  function linesFor(refinementId) {
    return previewLines.filter((line) => line.refinement === refinementId && familyById[line.familyId]?.enabled);
  }

  function asPreview(item, index) {
    return {
      id: item.id,
      name: item.name,
      summary: item.summary,
      suppliers: 18 + ((index * 23) % 90),
      icon: ["gear", "target", "refresh", "cube"][index % 4],
      familyId: item.familyId,
    };
  }

  function buildRefinements(query, productMatch) {
    const matched = curatedRefinements
      .filter((item) => showRefinement(query, item.label))
      .slice(0, 4)
      .map((item) => {
        const products = linesFor(item.id);
        const family = products[0] ? familyById[products[0].familyId] : null;
        return {
          id: item.id,
          label: item.label,
          products,
          productTotal: products.length ? item.productTotal : 0,
          family,
          subcategories: subcategoriesFor(item.id),
        };
      });
    if (matched.length) return matched;
    const products = productMatch.items.slice(0, 4).map(asPreview);
    return [
      {
        id: "typed",
        label: query.trim(),
        products,
        productTotal: productMatch.items.length,
        family: productMatch.family,
      },
    ];
  }

  function suggest(query) {
    const q = norm(query);
    if (!q) {
      return {
        mode: "popular",
        query: "",
        popular: popular.slice(0, 8),
        terms: [],
        categories: [],
        companies: [],
        products: [],
        productTotal: 0,
        family: null,
        productLatencyMs: 0,
      };
    }

    const productMatch = matchProducts(query);
    const preferredCategories = ["Bearings", "Bearings one-way", "Special ball bearings"];
    const matchedCategories = categories
      .filter((c) => tokenHits(q, c.label))
      .sort((a, b) => {
        const ai = preferredCategories.indexOf(a.label);
        const bi = preferredCategories.indexOf(b.label);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      })
      .slice(0, 3);
    const matchedCompanies = companies
      .filter((c) => tokenHits(q, `${c.label} ${c.location} ${c.about}`))
      .sort((a, b) => {
        const as = norm(a.label).startsWith(q) ? 0 : 1;
        const bs = norm(b.label).startsWith(q) ? 0 : 1;
        if (as !== bs) return as - bs;
        return (a.mark ? 0 : 1) - (b.mark ? 0 : 1);
      })
      .slice(0, 2);
    const terms = relatedTerms
      .filter((term) => term !== q && tokenHits(q, term))
      .slice(0, 5);
    const refinements = buildRefinements(query, productMatch);
    const withProducts = refinements.filter((item) => item.products.length);
    const preview = withProducts[withProducts.length - 1] || refinements[0];

    return {
      mode: "results",
      query: query.trim(),
      popular: [],
      terms,
      refinements,
      categories: matchedCategories,
      companies: matchedCompanies,
      products: preview?.products || [],
      productTotal: preview?.productTotal || 0,
      family: preview?.family || productMatch.family,
      productLatencyMs: productMatch.latencyMs,
    };
  }

  function productsFor(query) {
    return matchProducts(query).items;
  }

  function suppliersFor(query) {
    const q = norm(query);
    if (!q) return [];
    const productHits = matchProducts(query).items;
    const supplierIds = new Set(productHits.map((item) => item.supplierId));
    const matched = companies.filter((company) => {
      if (supplierIds.has(company.id)) return true;
      return tokenHits(q, `${company.label} ${company.location} ${company.about}`);
    });
    if (matched.length) return matched;
    const words = tokens(query);
    return companies.filter((company) =>
      words.some((word) => tokenHits(word, `${company.label} ${company.location} ${company.about}`))
    );
  }

  function productById(id) {
    return products.find((item) => item.id === id) || null;
  }

  return {
    families,
    suggest,
    productsFor,
    suppliersFor,
    productById,
    enabledFamilyCount: families.filter((f) => f.enabled).length,
  };
})();
