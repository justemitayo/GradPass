// Sample content for the GradPass clickable design. Nothing here is stored anywhere.

export type License = "licensed" | "open";
export type Tint = "cobalt" | "mint" | "peach" | "lilac" | "rose";
export type AccessMode = "cloud" | "desktop" | "lab";

export type ToolVariant = {
  id: string;
  label: string;
  mode: AccessMode;
  summary: string;
  defaultHours: number;
  maxSeats: number;
};

export type Guide = { title: string; minutes: number; steps: string[] };

export type Tool = {
  id: string;
  name: string;
  vendor: string;
  mark: string;
  category: string;
  license: License;
  tint: Tint;
  summary: string;
  version: string;
  launchUrl: string;
  launchLabel: string;
  desktopScheme?: string;
  popular?: boolean;
  seats?: { total: number; inUse: number };
  courses: string[];
  variants: ToolVariant[];
  guides: Guide[];
};

export type UserAccount = {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  email: string;
  school: string;
  department: string;
  level: string;
  studentId: string;
  validUntil: string;
  emailVerified: boolean;
  role: "student" | "admin";
};

export type WorkspaceItem = {
  key: string;
  toolId: string;
  variantId: string;
  variantLabel: string;
  mode: AccessMode;
  hours: number;
  seats: number;
  course?: string;
};

export type OrderStatus = "Active" | "Confirmed" | "Completed" | "Cancelled";

export type ReservationOrderItem = {
  toolId: string;
  toolName: string;
  variantLabel: string;
  mode: AccessMode;
  hours: number;
  seats: number;
};

export type ReservationOrder = {
  id: string;
  reference: string;
  createdAt: string;
  status: OrderStatus;
  course: string;
  note?: string;
  totalHours: number;
  totalSeats: number;
  items: ReservationOrderItem[];
};

export const student: UserAccount = {
  id: "u-0417",
  name: "Tolu Adeyemi",
  firstName: "Tolu",
  initials: "TA",
  email: "tolu.adeyemi@stu.futa.edu",
  school: "FUTA",
  department: "Civil Engineering",
  level: "300 Level",
  studentId: "NFU/ENG/22/0417",
  validUntil: "Sept 2027",
  emailVerified: true,
  role: "student",
};

export type Course = { code: string; title: string };

export const courses: Course[] = [
  { code: "CVE 301", title: "Structural Analysis I" },
  { code: "GEO 214", title: "Introduction to GIS" },
  { code: "EEE 305", title: "Signals & Systems" },
  { code: "STA 202", title: "Applied Statistics" },
  { code: "MEE 311", title: "Machine Design" },
];

const starter = (name: string): Guide[] => [
  {
    title: `Your first 10 minutes in ${name}`,
    minutes: 10,
    steps: [
      "Open a new file from the start screen and pick the template for your course.",
      "Find the three panels you will use most: tools on the left, canvas in the middle, properties on the right.",
      "Make one small change, then check the top bar — GradPass saves it to your project folder for you.",
    ],
  },
  {
    title: "Keyboard shortcuts worth learning",
    minutes: 4,
    steps: [
      "Undo and redo work the same as everywhere else: Ctrl+Z and Ctrl+Y.",
      "Press Space to repeat the last command instead of hunting for the button again.",
      "Hold Shift while dragging to keep lines straight or shapes in proportion.",
    ],
  },
  {
    title: "Exporting work for submission",
    minutes: 5,
    steps: [
      "Open File → Export and choose PDF unless your lecturer asked for the original file.",
      "Check the page size and scale in the preview before you confirm.",
      "The export lands in the same project folder, next to your working file.",
    ],
  },
];

export const departments = [
  "Civil Engineering",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Geomatics & GIS",
  "Statistics & Data Science",
  "Architecture",
] as const;

export const levels = [
  "100 Level",
  "200 Level",
  "300 Level",
  "400 Level",
  "500 Level",
  "Postgraduate",
] as const;

const licensedVariants: ToolVariant[] = [
  {
    id: "cloud",
    label: "Cloud browser session",
    mode: "cloud",
    summary: "Launch immediately in your browser — zero installs, autosaves to your course folder.",
    defaultHours: 2,
    maxSeats: 4,
  },
  {
    id: "desktop",
    label: "Local EDU license key",
    mode: "desktop",
    summary: "Install locally with a verified 12-month FUTA student seat activation.",
    defaultHours: 4,
    maxSeats: 1,
  },
  {
    id: "lab",
    label: "Group lab block",
    mode: "lab",
    summary: "Reserve concurrent seats for your assignment team in one shared course workspace.",
    defaultHours: 3,
    maxSeats: 6,
  },
];

const openVariants: ToolVariant[] = [
  {
    id: "cloud",
    label: "Cloud browser session",
    mode: "cloud",
    summary: "Runs in-browser with preloaded course packages and automatic project sync.",
    defaultHours: 2,
    maxSeats: 6,
  },
  {
    id: "desktop",
    label: "Local installer bundle",
    mode: "desktop",
    summary: "Download the verified open-source installer configured for your department.",
    defaultHours: 1,
    maxSeats: 1,
  },
];

export const tools: Tool[] = [
  {
    id: "autocad",
    name: "AutoCAD",
    vendor: "Autodesk",
    mark: "Ac",
    category: "CAD & Drafting",
    license: "licensed",
    tint: "rose",
    version: "2026 Education",
    launchUrl: "https://web.autocad.com",
    launchLabel: "web.autocad.com",
    desktopScheme: "autocad://",
    popular: true,
    summary: "Precise 2D drafting and 3D modelling for plans, sections and details.",
    seats: { total: 60, inUse: 18 },
    courses: ["CVE 301", "MEE 311"],
    variants: licensedVariants,
    guides: [
      {
        title: "Draw your first floor plan",
        minutes: 12,
        steps: [
          "Type UNITS and set the drawing to millimetres before anything else.",
          "Use LINE with Ortho on (F8) to trace the outer walls, typing each length.",
          "OFFSET the outline by your wall thickness, then TRIM the corners clean.",
          "Put doors and windows on their own layer so you can hide them later.",
        ],
      },
      ...starter("AutoCAD").slice(1),
    ],
  },
  {
    id: "matlab",
    name: "MATLAB",
    vendor: "MathWorks",
    mark: "Ml",
    category: "Computation",
    license: "licensed",
    tint: "peach",
    version: "R2025b Campus",
    launchUrl: "https://matlab.mathworks.com",
    launchLabel: "matlab.mathworks.com",
    desktopScheme: "matlab://",
    popular: true,
    summary: "Numerical computing, plotting and simulation for engineering maths.",
    seats: { total: 120, inUse: 47 },
    courses: ["EEE 305", "CVE 301"],
    variants: licensedVariants,
    guides: [
      {
        title: "Plot a signal and its spectrum",
        minutes: 8,
        steps: [
          "Create a time vector: t = 0:0.001:1;",
          "Build the signal: x = sin(2*pi*50*t) + 0.5*sin(2*pi*120*t);",
          "Plot it with plot(t, x), then take fft(x) and plot the magnitude.",
          "Label both axes before you screenshot — it is the first thing markers check.",
        ],
      },
      ...starter("MATLAB").slice(1),
    ],
  },
  {
    id: "arcgis",
    name: "ArcGIS Pro",
    vendor: "Esri",
    mark: "Ag",
    category: "GIS & Mapping",
    license: "licensed",
    tint: "mint",
    version: "3.4 Academic",
    launchUrl: "https://www.arcgis.com/index.html",
    launchLabel: "arcgis.com",
    desktopScheme: "arcgispro://",
    popular: true,
    summary: "Professional mapping and spatial analysis with the full Esri toolbox.",
    seats: { total: 40, inUse: 31 },
    courses: ["GEO 214"],
    variants: licensedVariants,
    guides: starter("ArcGIS Pro"),
  },
  {
    id: "solidworks",
    name: "SOLIDWORKS",
    vendor: "Dassault Systèmes",
    mark: "Sw",
    category: "CAD & Drafting",
    license: "licensed",
    tint: "cobalt",
    version: "2025 Student",
    launchUrl: "https://www.solidworks.com/domain/cloud-services",
    launchLabel: "solidworks.com",
    desktopScheme: "solidworks://",
    popular: true,
    summary: "Parametric 3D design for parts, assemblies and manufacturing drawings.",
    seats: { total: 35, inUse: 9 },
    courses: ["MEE 311"],
    variants: licensedVariants,
    guides: starter("SOLIDWORKS"),
  },
  {
    id: "spss",
    name: "SPSS Statistics",
    vendor: "IBM",
    mark: "Sp",
    category: "Statistics",
    license: "licensed",
    tint: "lilac",
    version: "v30 Campus",
    launchUrl: "https://www.ibm.com/products/spss-statistics",
    launchLabel: "ibm.com/spss-statistics",
    summary: "Point-and-click statistical analysis for surveys and research data.",
    seats: { total: 80, inUse: 22 },
    courses: ["STA 202"],
    variants: licensedVariants,
    guides: starter("SPSS"),
  },
  {
    id: "ansys",
    name: "Ansys Mechanical",
    vendor: "Ansys",
    mark: "An",
    category: "Simulation",
    license: "licensed",
    tint: "peach",
    version: "2025 R1",
    launchUrl: "https://www.ansys.com/academic",
    launchLabel: "ansys.com/academic",
    summary: "Finite element simulation for stress, heat and vibration problems.",
    seats: { total: 25, inUse: 6 },
    courses: ["MEE 311", "CVE 301"],
    variants: licensedVariants,
    guides: starter("Ansys"),
  },
  {
    id: "qgis",
    name: "QGIS",
    vendor: "QGIS project",
    mark: "Qg",
    category: "GIS & Mapping",
    license: "open",
    tint: "mint",
    version: "3.40 LTR",
    launchUrl: "https://qgis.org/download/",
    launchLabel: "qgis.org",
    summary: "A free, capable GIS for making maps and working with spatial layers.",
    courses: ["GEO 214"],
    variants: openVariants,
    guides: starter("QGIS"),
  },
  {
    id: "freecad",
    name: "FreeCAD",
    vendor: "FreeCAD community",
    mark: "Fc",
    category: "CAD & Drafting",
    license: "open",
    tint: "rose",
    version: "1.0",
    launchUrl: "https://www.freecad.org/downloads.php",
    launchLabel: "freecad.org",
    summary: "Open-source parametric 3D modeller for mechanical and product design.",
    courses: ["MEE 311"],
    variants: openVariants,
    guides: starter("FreeCAD"),
  },
  {
    id: "octave",
    name: "GNU Octave",
    vendor: "GNU project",
    mark: "Oc",
    category: "Computation",
    license: "open",
    tint: "cobalt",
    version: "9.2",
    launchUrl: "https://octave-online.net",
    launchLabel: "octave-online.net",
    summary: "A free numerical environment that runs most MATLAB scripts unchanged.",
    courses: ["EEE 305"],
    variants: openVariants,
    guides: starter("Octave"),
  },
  {
    id: "rstudio",
    name: "RStudio",
    vendor: "Posit",
    mark: "R",
    category: "Statistics",
    license: "open",
    tint: "cobalt",
    version: "2025.05",
    launchUrl: "https://posit.cloud",
    launchLabel: "posit.cloud",
    desktopScheme: "rstudio://",
    summary: "The standard workspace for R: statistics, charts and reproducible reports.",
    courses: ["STA 202"],
    variants: openVariants,
    guides: starter("RStudio"),
  },
  {
    id: "blender",
    name: "Blender",
    vendor: "Blender Foundation",
    mark: "Bl",
    category: "3D & Design",
    license: "open",
    tint: "peach",
    version: "4.3 LTS",
    launchUrl: "https://www.blender.org/download/",
    launchLabel: "blender.org",
    desktopScheme: "blender://",
    summary: "Free 3D modelling, rendering and animation for visual presentations.",
    courses: [],
    variants: openVariants,
    guides: starter("Blender"),
  },
  {
    id: "kicad",
    name: "KiCad",
    vendor: "KiCad project",
    mark: "Ki",
    category: "Electronics",
    license: "open",
    tint: "lilac",
    version: "9.0",
    launchUrl: "https://www.kicad.org/download/",
    launchLabel: "kicad.org",
    summary: "Schematic capture and circuit board layout, free for any project.",
    courses: ["EEE 305"],
    variants: openVariants,
    guides: starter("KiCad"),
  },
];

export const categories = Array.from(new Set(tools.map((t) => t.category)));

export function getTool(id: string): Tool | undefined {
  return tools.find((t) => t.id === id);
}

export function courseTitle(code: string): string {
  return courses.find((c) => c.code === code)?.title ?? "";
}

export type Project = {
  id: string;
  name: string;
  course: string;
  assignment: string;
  toolId: string;
  files: number;
  lastSaved: string;
  group?: string;
};

export const projects: Project[] = [
  {
    id: "p1",
    name: "Warren truss — load cases",
    course: "CVE 301",
    assignment: "Assignment 3",
    toolId: "autocad",
    files: 6,
    lastSaved: "Saved 12 minutes ago",
    group: "Group 4",
  },
  {
    id: "p2",
    name: "Deflection calculations",
    course: "CVE 301",
    assignment: "Assignment 3",
    toolId: "matlab",
    files: 3,
    lastSaved: "Saved yesterday, 21:40",
    group: "Group 4",
  },
  {
    id: "p3",
    name: "Campus flood-risk map",
    course: "GEO 214",
    assignment: "Term project",
    toolId: "arcgis",
    files: 14,
    lastSaved: "Saved 2 days ago",
  },
  {
    id: "p4",
    name: "Land-use layers practice",
    course: "GEO 214",
    assignment: "Lab 5",
    toolId: "qgis",
    files: 4,
    lastSaved: "Saved last week",
  },
  {
    id: "p5",
    name: "Filter design lab",
    course: "EEE 305",
    assignment: "Lab 2",
    toolId: "matlab",
    files: 5,
    lastSaved: "Saved 3 days ago",
  },
  {
    id: "p6",
    name: "Survey analysis",
    course: "STA 202",
    assignment: "Coursework 1",
    toolId: "spss",
    files: 2,
    lastSaved: "Saved 5 days ago",
  },
  {
    id: "p7",
    name: "Gearbox housing",
    course: "MEE 311",
    assignment: "Design brief",
    toolId: "solidworks",
    files: 9,
    lastSaved: "Saved last week",
    group: "Group 2",
  },
];

export type ToolRequest = {
  id: string;
  tool: string;
  course: string;
  reason: string;
  votes: number;
  status: "Under review" | "Collecting demand" | "Approved";
};

export const toolRequests: ToolRequest[] = [
  {
    id: "r1",
    tool: "Autodesk Revit",
    course: "CVE 301",
    reason: "Needed for the BIM component of the final-year design studio.",
    votes: 86,
    status: "Under review",
  },
  {
    id: "r2",
    tool: "Proteus",
    course: "EEE 305",
    reason: "Circuit simulation for microcontroller labs — most of us use cracked copies.",
    votes: 64,
    status: "Collecting demand",
  },
  {
    id: "r3",
    tool: "ETABS",
    course: "CVE 301",
    reason: "Building analysis for the multi-storey frame project.",
    votes: 41,
    status: "Collecting demand",
  },
  {
    id: "r4",
    tool: "Stata",
    course: "STA 202",
    reason: "Our econometrics elective is taught entirely in Stata.",
    votes: 29,
    status: "Approved",
  },
];

export type Portal = { id: string; name: string; kind: string; connected: boolean };

export const portals: Portal[] = [
  { id: "jstor", name: "JSTOR", kind: "Research database", connected: true },
  { id: "ieee", name: "IEEE Xplore", kind: "Research database", connected: true },
  { id: "sciencedirect", name: "ScienceDirect", kind: "Journals", connected: false },
  { id: "github", name: "GitHub Student Pack", kind: "Developer benefits", connected: true },
  { id: "autodesk", name: "Autodesk Education", kind: "Student plan", connected: false },
  { id: "library", name: "FUTA e-Library", kind: "Academic portal", connected: true },
];

export type Session = {
  id: string;
  student: string;
  toolId: string;
  course: string;
  started: string;
  minutes: number;
  group?: string;
};

export const sessions: Session[] = [
  {
    id: "s1",
    student: "Tolu Adeyemi",
    toolId: "autocad",
    course: "CVE 301",
    started: "Today, 09:12",
    minutes: 74,
    group: "Group 4",
  },
  {
    id: "s2",
    student: "Amara Nwosu",
    toolId: "matlab",
    course: "CVE 301",
    started: "Today, 08:47",
    minutes: 52,
    group: "Group 4",
  },
  {
    id: "s3",
    student: "Kelechi Obi",
    toolId: "arcgis",
    course: "GEO 214",
    started: "Today, 08:30",
    minutes: 96,
  },
  {
    id: "s4",
    student: "Fatima Bello",
    toolId: "spss",
    course: "STA 202",
    started: "Today, 07:58",
    minutes: 33,
  },
  {
    id: "s5",
    student: "Daniel Eze",
    toolId: "autocad",
    course: "CVE 301",
    started: "Yesterday, 22:05",
    minutes: 18,
    group: "Group 4",
  },
  {
    id: "s6",
    student: "Zainab Yusuf",
    toolId: "solidworks",
    course: "MEE 311",
    started: "Yesterday, 19:40",
    minutes: 121,
    group: "Group 2",
  },
  {
    id: "s7",
    student: "Ifeanyi Okeke",
    toolId: "matlab",
    course: "EEE 305",
    started: "Yesterday, 17:22",
    minutes: 64,
  },
  {
    id: "s8",
    student: "Amara Nwosu",
    toolId: "autocad",
    course: "CVE 301",
    started: "Yesterday, 15:10",
    minutes: 88,
    group: "Group 4",
  },
  {
    id: "s9",
    student: "Seun Bakare",
    toolId: "qgis",
    course: "GEO 214",
    started: "Yesterday, 14:02",
    minutes: 41,
  },
  {
    id: "s10",
    student: "Chidi Umeh",
    toolId: "ansys",
    course: "MEE 311",
    started: "Yesterday, 11:36",
    minutes: 57,
    group: "Group 2",
  },
];

export const groupParticipation = {
  course: "CVE 301",
  group: "Group 4",
  assignment: "Assignment 3 — Warren truss",
  members: [
    { name: "Amara Nwosu", minutes: 412, sessions: 9 },
    { name: "Tolu Adeyemi", minutes: 356, sessions: 7 },
    { name: "Daniel Eze", minutes: 64, sessions: 2 },
    { name: "Bisi Lawal", minutes: 0, sessions: 0 },
  ],
};

export const initialOrders: ReservationOrder[] = [
  {
    id: "ord-1003",
    reference: "GP-2026-1042",
    createdAt: "Today, 09:05",
    status: "Active",
    course: "CVE 301",
    note: "Group 4 truss calculations and drafting block",
    totalHours: 5,
    totalSeats: 4,
    items: [
      {
        toolId: "autocad",
        toolName: "AutoCAD",
        variantLabel: "Group lab block",
        mode: "lab",
        hours: 3,
        seats: 2,
      },
      {
        toolId: "matlab",
        toolName: "MATLAB",
        variantLabel: "Cloud browser session",
        mode: "cloud",
        hours: 2,
        seats: 2,
      },
    ],
  },
  {
    id: "ord-1002",
    reference: "GP-2026-1018",
    createdAt: "2 days ago",
    status: "Completed",
    course: "GEO 214",
    totalHours: 3,
    totalSeats: 1,
    items: [
      {
        toolId: "arcgis",
        toolName: "ArcGIS Pro",
        variantLabel: "Cloud browser session",
        mode: "cloud",
        hours: 3,
        seats: 1,
      },
    ],
  },
  {
    id: "ord-1001",
    reference: "GP-2026-0987",
    createdAt: "Last week",
    status: "Confirmed",
    course: "MEE 311",
    note: "12-month campus activation for gearbox brief",
    totalHours: 4,
    totalSeats: 1,
    items: [
      {
        toolId: "solidworks",
        toolName: "SOLIDWORKS",
        variantLabel: "Local EDU license key",
        mode: "desktop",
        hours: 4,
        seats: 1,
      },
    ],
  },
];
