const LAB_RANKS = [
  { min: 0, name: "Trainee" },
  { min: 90, name: "Process Operator" },
  { min: 210, name: "Module Engineer" },
  { min: 360, name: "Yield Specialist" },
  { min: 540, name: "Fab Supervisor" }
];

const BADGE_LIBRARY = [
  {
    id: "first-clear",
    title: "First Clear",
    description: "Complete your first module."
  },
  {
    id: "streak-two",
    title: "Hot Streak",
    description: "Answer two quizzes correctly in a row."
  },
  {
    id: "mid-fab",
    title: "Mid-Fab",
    description: "Finish at least half of the process flow."
  },
  {
    id: "lab-complete",
    title: "Lab Complete",
    description: "Clear every module in the virtual lab."
  }
];

const STEPS = [
  {
    id: 0,
    name: "Silicon Wafer Prep",
    short: "Wafer Prep",
    desc: "Qualify a polished 300 mm wafer before front-end processing begins.",
    goal: "Understand how a raw silicon substrate is inspected, polished, and released for device fabrication.",
    scenario: "You are in the incoming wafer qualification bay preparing substrate lots for a phone processor, an automotive controller, and an image sensor line.",
    concept: "High-purity silicon is grown into a single crystal ingot, sliced into wafers, lapped, and polished until the surface is nearly atomically flat. Front-end modules depend on this surface being clean, defect-free, and stable before any thin films or patterns are added.",
    physics: "Silicon uses a diamond cubic crystal lattice. Surface roughness below 0.1 nm RMS and low defect density are essential because crystal defects and particles propagate through later layers and reduce electrical yield.",
    realWorld: "The same wafer qualification flow is used before building phone application processors, camera sensors, SSD controllers, and many automotive microcontrollers.",
    operatorNote: "In a real fab, incoming control charts for bow, warp, roughness, and oxygen concentration decide whether the lot is released, reworked, or held.",
    products: ["Phone application processor", "Automotive MCU", "CMOS image sensor", "SSD controller"],
    checks: [
      "Surface roughness must stay below 0.1 nm RMS.",
      "Incoming particles are checked before the wafer enters the next module.",
      "Wafer bow and flatness are verified to avoid lithography focus issues later."
    ],
    metrics: [
      { label: "Wafer Diameter", value: "300 mm", status: "good" },
      { label: "Thickness", value: "775 um", status: "" },
      { label: "Crystal Orientation", value: "<100>", status: "" },
      { label: "Purity", value: "99.9999999%", status: "good" },
      { label: "Roughness", value: "< 0.1 nm RMS", status: "good" }
    ],
    quiz: {
      question: "Why is wafer flatness verified before lithography and thin-film processing?",
      options: [
        "To increase the wafer color contrast",
        "To keep focus, overlay, and film thickness uniform across the wafer",
        "To make the wafer easier to dice immediately",
        "To reduce package size later"
      ],
      answer: 1,
      explanation: "Flatness affects focus, overlay, and uniformity. If the substrate starts out warped or rough, the error grows during the rest of the flow."
    },
    actions: [
      {
        label: "Inspect Wafer Surface",
        result: "Optical scan complete. Surface particle map shows only edge contamination outside the active die region.",
        hud: "Surface inspection passed",
        xp: 15
      },
      {
        label: "Run CMP Polish",
        result: "CMP cycle complete. The polishing pad reduced micro-scratches and improved local planarity across the wafer.",
        hud: "CMP polishing complete",
        xp: 15
      },
      {
        label: "Verify Flatness",
        result: "Metrology review complete. Global flatness and roughness are within release limits for the next module.",
        hud: "Metrology release approved",
        xp: 20
      }
    ],
    sceneType: "wafer"
  },
  {
    id: 1,
    name: "Thermal Oxidation",
    short: "Oxidation",
    desc: "Grow a controlled silicon dioxide layer for insulation and surface protection.",
    goal: "Learn how thermal oxidation grows a thin silicon dioxide film with tightly controlled thickness.",
    scenario: "You are running a furnace module that prepares gate oxide and field isolation films used by logic devices and power-management chips.",
    concept: "Silicon reacts with oxygen or steam at elevated temperature to grow silicon dioxide directly from the wafer surface. The resulting oxide is used for insulation, interface control, and masking in later steps.",
    physics: "Oxide growth consumes silicon from the substrate. Dry oxidation gives denser, higher-quality films, while wet oxidation grows faster. Thickness, temperature, and ambient chemistry all shift the kinetics.",
    realWorld: "Thermal oxide is fundamental in logic transistors, analog ICs, display drivers, and many image-sensor structures.",
    operatorNote: "Recipe drift here is expensive because a few extra nanometers can shift threshold voltage or stress later pattern transfer steps.",
    products: ["Power-management IC", "Display driver", "Phone SoC", "Sensor interface ASIC"],
    checks: [
      "Furnace temperature uniformity must hold across the tube.",
      "Oxide thickness is checked by ellipsometry before the lot moves forward.",
      "Film density matters because weak oxide can break down under electric field."
    ],
    metrics: [
      { label: "Temperature", value: "1050 C", status: "warn" },
      { label: "Oxide Thickness", value: "12.0 nm target", status: "good" },
      { label: "Ambient", value: "Dry O2", status: "" },
      { label: "Growth Rate", value: "About 2 nm/min", status: "" },
      { label: "Breakdown Field", value: "10 MV/cm", status: "good" }
    ],
    quiz: {
      question: "What is the main reason fabs measure oxide thickness immediately after thermal oxidation?",
      options: [
        "To decide the wafer color for packaging",
        "To confirm the insulating layer matches the device electrical target",
        "To estimate the saw blade setting for dicing",
        "To remove the need for later inspection"
      ],
      answer: 1,
      explanation: "Oxide thickness directly affects device behavior and later process windows, so thickness metrology is a standard release check."
    },
    actions: [
      {
        label: "Load Furnace",
        result: "Wafer boat loaded into the oxidation tube. Temperature ramp sequence started under clean oxygen flow.",
        hud: "Furnace loading complete",
        xp: 15
      },
      {
        label: "Set Temperature 1050 C",
        result: "The furnace stabilized at the target temperature and the oxidation recipe entered the growth hold.",
        hud: "Growth temperature reached",
        xp: 15
      },
      {
        label: "Measure Oxide Thickness",
        result: "Ellipsometry confirms the oxide layer is on target and ready for resist coating.",
        hud: "Oxide metrology complete",
        xp: 20
      }
    ],
    sceneType: "oxide"
  },
  {
    id: 2,
    name: "Photoresist Coating",
    short: "PR Coating",
    desc: "Apply a uniform light-sensitive resist film before patterning.",
    goal: "Understand how spin coating creates a repeatable photoresist film across the wafer.",
    scenario: "You are prepping wafers for a patterning module that will print transistor and interconnect layers used by compute and memory products.",
    concept: "Liquid photoresist is dispensed onto the wafer center and spread by spin coating. The final film thickness depends on viscosity, spin speed, and solvent evaporation. A soft bake removes solvent and improves coating stability before exposure.",
    physics: "Centrifugal force and fluid viscosity determine film spread. Positive chemically amplified resists become more soluble after exposure, while bake conditions tune acid diffusion and line-edge roughness.",
    realWorld: "This coating stage supports products from laptop CPUs to NAND flash and camera sensors because every patterned layer needs a controlled imaging film.",
    operatorNote: "Edge bead control and bake repeatability are common sources of yield loss when a resist coat is out of spec.",
    products: ["Laptop CPU", "NAND flash", "5G RF transceiver", "Camera sensor"],
    checks: [
      "Spin speed and dispense volume determine final film thickness.",
      "Edge bead removal prevents focus and handling defects.",
      "Soft bake must remove solvent without distorting the resist chemistry."
    ],
    metrics: [
      { label: "Spin Speed", value: "3000 RPM", status: "" },
      { label: "Film Thickness", value: "200 nm target", status: "good" },
      { label: "Uniformity", value: "+/- 1 nm", status: "good" },
      { label: "Soft Bake", value: "90 C for 60 s", status: "" },
      { label: "Resist Type", value: "Positive CAR", status: "" }
    ],
    quiz: {
      question: "Why is the soft-bake step important after resist coating?",
      options: [
        "It removes solvent and stabilizes the resist before exposure",
        "It grows the oxide layer thicker",
        "It bonds the wafer directly to the package substrate",
        "It performs the final electrical test"
      ],
      answer: 0,
      explanation: "Soft bake removes excess solvent and improves film stability, which helps lithography stay uniform and repeatable."
    },
    actions: [
      {
        label: "Dispense Resist",
        result: "A controlled resist volume was dispensed at wafer center to begin the coating recipe.",
        hud: "Resist dispense complete",
        xp: 15
      },
      {
        label: "Spin at 3000 RPM",
        result: "Spin cycle complete. The resist spread into a uniform film suitable for high-resolution exposure.",
        hud: "Spin coating stabilized",
        xp: 15
      },
      {
        label: "Soft Bake 90 C",
        result: "Bake complete. Solvent loss is within window and the wafer is ready for the scanner track.",
        hud: "Soft bake complete",
        xp: 20
      }
    ],
    sceneType: "resist"
  },
  {
    id: 3,
    name: "Photolithography",
    short: "Lithography",
    desc: "Project the circuit pattern from mask to resist using optical imaging.",
    goal: "Learn how alignment, optics, and exposure transfer nanoscale features onto the wafer.",
    scenario: "You are in a scanner bay patterning a logic metal layer used in processors, AI accelerators, and high-speed networking chips.",
    concept: "The photomask contains the circuit image. The scanner aligns the wafer, projects light through the mask and reduction optics, and exposes the resist field by field. Precise alignment is essential because every new layer must land on top of earlier structures.",
    physics: "Optical resolution depends on wavelength, numerical aperture, and process factor. Shorter wavelength and higher NA improve print resolution, but process stability and overlay control remain limiting factors.",
    realWorld: "Patterning defines transistor gates, vias, and wiring in products such as GPUs, modem chips, and advanced networking ASICs.",
    operatorNote: "Scanner throughput matters, but overlay and critical dimension control are the true gatekeepers for releasing advanced-node lots.",
    products: ["AI accelerator", "GPU", "5G modem", "Networking ASIC"],
    checks: [
      "Mask alignment must stay inside the overlay budget.",
      "Exposure dose controls whether the resist prints the intended feature size.",
      "Critical-dimension review confirms the printed shape before etch."
    ],
    metrics: [
      { label: "Light Source", value: "EUV 13.5 nm", status: "good" },
      { label: "Resolution", value: "Sub-10 nm", status: "good" },
      { label: "Overlay Error", value: "+/- 0.5 nm", status: "good" },
      { label: "Numerical Aperture", value: "0.33", status: "" },
      { label: "Throughput", value: "125 wafers/hr", status: "" }
    ],
    quiz: {
      question: "Which scanner adjustment most directly affects whether the printed feature size lands on target?",
      options: [
        "Changing package underfill",
        "Changing exposure dose and focus settings",
        "Increasing the dicing blade diameter",
        "Lowering burn-in temperature"
      ],
      answer: 1,
      explanation: "Exposure dose and focus strongly influence the resist image and resulting feature size, so they are central lithography controls."
    },
    actions: [
      {
        label: "Align Photomask",
        result: "Alignment marks locked. The scanner matched the new field to the previous layer within the overlay budget.",
        hud: "Mask alignment verified",
        xp: 15
      },
      {
        label: "Expose Pattern",
        result: "The exposure pass transferred the mask image into the resist across the target die fields.",
        hud: "Exposure pass complete",
        xp: 15
      },
      {
        label: "Check Critical Dimension",
        result: "CD metrology confirms the printed lines and spaces are inside the process window.",
        hud: "CD review passed",
        xp: 20
      }
    ],
    sceneType: "litho"
  },
  {
    id: 4,
    name: "Development and Etch",
    short: "Etch",
    desc: "Develop the resist and transfer the pattern into underlying material.",
    goal: "Understand how the wafer pattern becomes a three-dimensional feature through development and plasma etch.",
    scenario: "You are transferring a contact and trench layer used in logic interconnect and memory cell structures.",
    concept: "After exposure, the wafer is developed so the resist pattern appears. That resist then protects certain regions while plasma or chemical etch removes the exposed material below. Modern device structures depend on anisotropic etch profiles with minimal undercut.",
    physics: "Reactive-ion etch combines chemical reactions with ion-driven directionality. Etch selectivity, chamber pressure, and ion energy determine whether the process keeps vertical sidewalls and preserves the mask.",
    realWorld: "Etch forms transistor gates, memory trenches, contact holes, and wiring shapes found in CPUs, DRAM, and sensor products.",
    operatorNote: "A good etch recipe balances profile control, selectivity, loading effects, and damage to the layers that must remain intact.",
    products: ["CPU interconnect", "DRAM cell array", "Power MOSFET", "CMOS image sensor"],
    checks: [
      "Developer timing must cleanly reveal the intended resist image.",
      "Plasma chemistry must favor the target layer over the mask and stop layer.",
      "Etch depth and sidewall shape are inspected before the lot moves on."
    ],
    metrics: [
      { label: "Etch Type", value: "ICP-RIE", status: "" },
      { label: "Selectivity", value: "Greater than 50:1", status: "good" },
      { label: "Anisotropy", value: "Near 99%", status: "good" },
      { label: "Chamber Pressure", value: "25 mTorr", status: "" },
      { label: "Etch Rate", value: "120 nm/min", status: "" }
    ],
    quiz: {
      question: "Why do advanced fabs prefer anisotropic plasma etching for fine features?",
      options: [
        "It creates vertical sidewalls and protects feature dimensions",
        "It removes the need for lithography",
        "It turns positive resist into negative resist",
        "It performs final package test automatically"
      ],
      answer: 0,
      explanation: "Directional plasma etch helps keep the pattern narrow and vertical. Isotropic etch would undercut the mask and distort small features."
    },
    actions: [
      {
        label: "Develop Resist",
        result: "Developer opened the exposed resist regions, revealing the mask that will drive the etch pattern.",
        hud: "Resist development complete",
        xp: 15
      },
      {
        label: "Load Etch Chamber",
        result: "The wafer transferred into the plasma etch chamber and reached base process conditions.",
        hud: "Etch chamber ready",
        xp: 15
      },
      {
        label: "Measure Etch Depth",
        result: "Profile metrology confirms trench depth and sidewall angle are inside the process window.",
        hud: "Etch depth confirmed",
        xp: 20
      }
    ],
    sceneType: "etch"
  },
  {
    id: 5,
    name: "Inspection and Metrology",
    short: "Inspection",
    desc: "Find defects and measure critical process outputs before release.",
    goal: "Learn how fabs inspect wafers for particles, pattern defects, overlay error, and yield risk.",
    scenario: "You are reviewing in-line inspection results before sending a high-value lot to the next module.",
    concept: "Inspection tools search for particles and pattern defects, while metrology tools quantify line width, overlay, and other critical outputs. These measurements feed process control systems and determine if a lot should continue, be reworked, or be held.",
    physics: "Optical inspection uses scattering and imaging to find defects quickly over large areas. SEM-based metrology uses focused electrons to resolve features below optical limits. Statistical process control then tracks drift across wafers, lots, and tools.",
    realWorld: "This is the checkpoint that protects yields for products with large die sizes such as GPUs, AI accelerators, and image sensors, where one killer defect can scrap a valuable die.",
    operatorNote: "The real decision is not only whether a defect exists, but whether the defect is yield-limiting, repeatable, and linked to a specific tool or recipe drift.",
    products: ["GPU", "AI accelerator", "Automotive radar chip", "High-resolution image sensor"],
    checks: [
      "Defect maps reveal whether the issue is random or tool-induced.",
      "Critical dimension and overlay checks confirm the process window is still centered.",
      "Yield maps show whether failures cluster at edge, center, or by scanner field."
    ],
    metrics: [
      { label: "SEM Resolution", value: "Below 1 nm", status: "good" },
      { label: "Defect Sensitivity", value: "10 nm", status: "good" },
      { label: "Overlay Budget", value: "+/- 1.5 nm", status: "good" },
      { label: "Inspection Speed", value: "5 wafers/hr", status: "" },
      { label: "Yield Target", value: "Above 95%", status: "good" }
    ],
    quiz: {
      question: "What is a yield map most useful for during in-line review?",
      options: [
        "Choosing the package color for shipment",
        "Showing where good and bad die cluster across the wafer",
        "Setting the final burn-in temperature",
        "Estimating the solder bump pitch"
      ],
      answer: 1,
      explanation: "Yield maps make spatial patterns visible. That helps engineers distinguish random defects from process or equipment signatures."
    },
    actions: [
      {
        label: "Load to SEM",
        result: "The wafer is secured on the SEM stage and the inspection recipe is ready to run.",
        hud: "SEM stage loaded",
        xp: 15
      },
      {
        label: "Run Defect Scan",
        result: "Inspection completed. Defect candidates were classified and added to the review queue.",
        hud: "Defect scan complete",
        xp: 15
      },
      {
        label: "Analyze Yield Map",
        result: "Spatial review suggests edge-dominant loss with only a few killer defects in the active field region.",
        hud: "Yield review complete",
        xp: 20
      }
    ],
    sceneType: "inspect"
  },
  {
    id: 6,
    name: "Packaging and Test",
    short: "Packaging",
    desc: "Attach the finished die to a package and validate final operation.",
    goal: "Understand how known-good die become a shipped product through assembly, interconnect, and test.",
    scenario: "You are preparing advanced logic die for package assembly and final electrical screening before customer shipment.",
    concept: "After wafer fabrication, the wafer is diced, known-good die are attached to a substrate, and electrical connections are made through wire bonds or solder bumps. Final test screens functional failures before the product reaches system integrators.",
    physics: "Package reliability depends on thermal stress, solder fatigue, and electrical parasitics. Underfill and substrate design help protect fine-pitch interconnects, especially in large or high-power devices.",
    realWorld: "This stage enables chips to survive board assembly and real product use in laptops, servers, vehicles, and industrial controls.",
    operatorNote: "Final test is expensive because it happens late, so catching process escapes earlier in the fab is always cheaper than losing them here.",
    products: ["Laptop CPU package", "Server accelerator", "Automotive controller", "Industrial edge processor"],
    checks: [
      "Only known-good die should move into expensive assembly flow.",
      "Bond quality and solder integrity determine long-term reliability.",
      "Final electrical test confirms the packaged device behaves as specified."
    ],
    metrics: [
      { label: "Package Type", value: "Flip-chip BGA", status: "good" },
      { label: "Bump Pitch", value: "40 to 130 um", status: "" },
      { label: "Test Coverage", value: "Above 99.9%", status: "good" },
      { label: "Burn-in Temperature", value: "125 C", status: "warn" },
      { label: "Final Yield", value: "97.2%", status: "good" }
    ],
    quiz: {
      question: "Why is underfill commonly used in flip-chip packaging?",
      options: [
        "To color the package for product branding",
        "To reinforce solder joints and reduce thermal-mechanical stress",
        "To make the die easier to expose in lithography",
        "To increase oxide growth rate"
      ],
      answer: 1,
      explanation: "Underfill distributes thermal-mechanical stress across the die-to-substrate interface and helps protect fine-pitch solder joints from fatigue."
    },
    actions: [
      {
        label: "Dice Wafer",
        result: "The wafer was singulated and known-good die were separated for package assembly.",
        hud: "Dicing complete",
        xp: 15
      },
      {
        label: "Bond Die",
        result: "Die attach and interconnect completed. The package stack is ready for electrical screening.",
        hud: "Die bonding complete",
        xp: 15
      },
      {
        label: "Run Functional Test",
        result: "Final test complete. Passing units are released for shipment while failing units are binned for analysis.",
        hud: "Final test complete",
        xp: 20
      }
    ],
    sceneType: "package"
  }
];
