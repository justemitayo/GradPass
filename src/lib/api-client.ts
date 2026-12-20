// Typed API contract layer for GradPass.
// Uses an in-memory adapter seeded from gradpass-data.ts until a live backend URL is configured.

import {
  courses,
  groupParticipation,
  initialOrders,
  portals as initialPortals,
  projects as initialProjects,
  sessions as initialSessions,
  student,
  toolRequests as initialRequests,
  tools as initialTools,
  type Portal,
  type Project,
  type ReservationOrder,
  type ReservationOrderItem,
  type Session,
  type Tool,
  type ToolRequest,
  type UserAccount,
} from "@/lib/gradpass-data";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status = 500, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export const DEMO_VERIFICATION_CODE = "123456";

export interface ToolFilterParams {
  q?: string | undefined;
  license?: string | undefined;
  cat?: string | undefined;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  department: string;
  level: string;
  password: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface AuthResponse {
  user: UserAccount;
  token: string;
}

export interface CreateRequestPayload {
  tool: string;
  course: string;
  reason: string;
}

export interface CreateOrderPayload {
  course: string;
  note?: string | undefined;
  items: ReservationOrderItem[];
}

export interface AdminOverviewResponse {
  activeStudents: number;
  weeklySessions: number;
  seatsInUse: number;
  seatsTotal: number;
  openRequests: number;
  licensedTools: Tool[];
  topRequests: ToolRequest[];
  sessions: Session[];
  groupParticipation: typeof groupParticipation;
}

// Simulated latency so skeletons and mutation states are visible during preview.
const delay = (ms = 180) =>
  typeof process !== "undefined" && process.env["NODE_ENV"] === "test"
    ? Promise.resolve()
    : new Promise<void>((resolve) => setTimeout(resolve, ms));

// In-memory store representing backend tables during the preview.
let requestsDb: ToolRequest[] = [...initialRequests];
let votedIdsDb: string[] = [];
let ordersDb: ReservationOrder[] = [...initialOrders];
let portalsDb: Portal[] = [...initialPortals];
let currentAccount: UserAccount = { ...student };

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GP";
  if (parts.length === 1) return (parts[0] ?? "GP").slice(0, 2).toUpperCase();
  const first = parts[0]?.[0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

export const authApi = {
  /** POST /api/auth/login */
  async login(payload: LoginPayload): Promise<AuthResponse> {
    await delay(320);
    const email = payload.email.trim().toLowerCase();
    if (!email.includes("@")) {
      throw new ApiError("Enter a valid school email address.", 400, "INVALID_EMAIL");
    }
    if (payload.password.length < 6) {
      throw new ApiError("Password must be at least 6 characters.", 401, "INVALID_CREDENTIALS");
    }

    const isDemo = email === student.email.toLowerCase();
    const user: UserAccount = isDemo
      ? { ...student }
      : {
          ...currentAccount,
          email,
          name: email.split("@")[0]?.replace(/[._-]/g, " ") ?? "Student",
          firstName: (email.split("@")[0]?.split(/[._-]/)[0] ?? "Student").replace(/^./, (c) =>
            c.toUpperCase(),
          ),
          initials: buildInitials(email.split("@")[0]?.replace(/[._-]/g, " ") ?? "GP"),
          emailVerified: true,
        };
    currentAccount = user;
    return { user, token: `gp_tok_${Date.now().toString(36)}` };
  },

  /** POST /api/auth/register */
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    await delay(380);
    const email = payload.email.trim().toLowerCase();
    const fullName = payload.name.trim();
    const firstName = fullName.split(/\s+/)[0] ?? fullName;
    const user: UserAccount = {
      id: `u-${Date.now().toString(36)}`,
      name: fullName,
      firstName,
      initials: buildInitials(fullName),
      email,
      school: "FUTA",
      department: payload.department,
      level: payload.level,
      studentId: `NFU/STU/${new Date().getFullYear().toString().slice(-2)}/${Math.floor(1000 + Math.random() * 9000)}`,
      validUntil: "Sept 2028",
      emailVerified: false,
      role: "student",
    };
    currentAccount = user;
    return { user, token: `gp_tok_${Date.now().toString(36)}` };
  },

  /** POST /api/auth/verify-email */
  async verifyEmail(
    payload: VerifyEmailPayload,
  ): Promise<{ verified: boolean; user: UserAccount }> {
    await delay(300);
    if (payload.code.trim() !== DEMO_VERIFICATION_CODE) {
      throw new ApiError(
        `Invalid verification code. Use ${DEMO_VERIFICATION_CODE} for this preview.`,
        400,
        "INVALID_OTP",
      );
    }
    currentAccount = {
      ...currentAccount,
      email: payload.email.trim().toLowerCase(),
      emailVerified: true,
    };
    return { verified: true, user: { ...currentAccount } };
  },

  /** POST /api/auth/resend-verification */
  async resendVerification(_email: string): Promise<{ sent: true }> {
    await delay(240);
    return { sent: true };
  },

  /** POST /api/auth/logout */
  async logout(): Promise<{ ok: true }> {
    await delay(120);
    return { ok: true };
  },

  /** GET /api/auth/me */
  async me(): Promise<UserAccount> {
    await delay(120);
    return { ...currentAccount };
  },
};

export const toolsApi = {
  /** GET /api/tools?q=&license=&cat= */
  async list(filters: ToolFilterParams = {}): Promise<Tool[]> {
    await delay(180);
    const term = filters.q?.trim().toLowerCase() ?? "";
    return initialTools.filter(
      (t) =>
        (!filters.license || t.license === filters.license) &&
        (!filters.cat || t.category === filters.cat) &&
        (!term || `${t.name} ${t.vendor} ${t.category} ${t.summary}`.toLowerCase().includes(term)),
    );
  },

  /** GET /api/tools/:id */
  async getById(id: string): Promise<Tool> {
    await delay(140);
    const tool = initialTools.find((t) => t.id === id);
    if (!tool) {
      throw new ApiError("Tool not found in library.", 404, "TOOL_NOT_FOUND");
    }
    return tool;
  },
};

export const projectsApi = {
  /** GET /api/projects */
  async list(): Promise<{ courses: typeof courses; projects: Project[] }> {
    await delay(180);
    return { courses, projects: initialProjects };
  },
};

export const requestsApi = {
  /** GET /api/requests */
  async list(): Promise<{ requests: ToolRequest[]; votedIds: string[] }> {
    await delay(180);
    return {
      requests: [...requestsDb].sort((a, b) => b.votes - a.votes),
      votedIds: [...votedIdsDb],
    };
  },

  /** POST /api/requests */
  async create(payload: CreateRequestPayload): Promise<ToolRequest> {
    await delay(260);
    const name = payload.tool.trim();
    if (!name || !payload.course) {
      throw new ApiError("Add the tool name and choose a course.", 400, "VALIDATION_ERROR");
    }
    const created: ToolRequest = {
      id: `req-${Date.now().toString(36)}`,
      tool: name,
      course: payload.course,
      reason: payload.reason.trim() || "No reason given.",
      votes: 1,
      status: "Collecting demand",
    };
    requestsDb = [created, ...requestsDb];
    votedIdsDb = [...votedIdsDb, created.id];
    return created;
  },

  /** POST /api/requests/:id/vote */
  async toggleVote(id: string): Promise<{ request: ToolRequest; voted: boolean }> {
    await delay(160);
    const target = requestsDb.find((r) => r.id === id);
    if (!target) {
      throw new ApiError("Request not found.", 404, "REQUEST_NOT_FOUND");
    }
    const hasVoted = votedIdsDb.includes(id);
    const updated: ToolRequest = {
      ...target,
      votes: Math.max(0, target.votes + (hasVoted ? -1 : 1)),
    };
    requestsDb = requestsDb.map((r) => (r.id === id ? updated : r));
    votedIdsDb = hasVoted ? votedIdsDb.filter((v) => v !== id) : [...votedIdsDb, id];
    return { request: updated, voted: !hasVoted };
  },
};

export const ordersApi = {
  /** GET /api/orders */
  async list(): Promise<ReservationOrder[]> {
    await delay(180);
    return [...ordersDb];
  },

  /** POST /api/orders */
  async create(payload: CreateOrderPayload): Promise<ReservationOrder> {
    await delay(320);
    if (payload.items.length === 0) {
      throw new ApiError("Your workspace queue is empty.", 400, "EMPTY_QUEUE");
    }
    const totalHours = payload.items.reduce((sum, item) => sum + item.hours, 0);
    const totalSeats = payload.items.reduce((sum, item) => sum + item.seats, 0);
    const refNumber = 1043 + ordersDb.length;
    const order: ReservationOrder = {
      id: `ord-${Date.now().toString(36)}`,
      reference: `GP-2026-${refNumber}`,
      createdAt: "Just now",
      status: "Confirmed",
      course: payload.course,
      ...(payload.note?.trim() ? { note: payload.note.trim() } : {}),
      totalHours,
      totalSeats,
      items: payload.items,
    };
    ordersDb = [order, ...ordersDb];
    return order;
  },
};

export const portalsApi = {
  /** GET /api/portals */
  async list(): Promise<Portal[]> {
    await delay(140);
    return [...portalsDb];
  },

  /** PATCH /api/portals/:id */
  async toggle(id: string, connected: boolean): Promise<Portal> {
    await delay(140);
    const target = portalsDb.find((p) => p.id === id);
    if (!target) {
      throw new ApiError("Portal not found.", 404, "PORTAL_NOT_FOUND");
    }
    const updated: Portal = { ...target, connected };
    portalsDb = portalsDb.map((p) => (p.id === id ? updated : p));
    return updated;
  },
};

export const adminApi = {
  /** GET /api/admin/overview */
  async getOverview(): Promise<AdminOverviewResponse> {
    await delay(200);
    const licensedTools = initialTools.filter((t) => Boolean(t.seats));
    const seatsInUse = licensedTools.reduce((n, t) => n + (t.seats?.inUse ?? 0), 0);
    const seatsTotal = licensedTools.reduce((n, t) => n + (t.seats?.total ?? 0), 0);
    return {
      activeStudents: 214,
      weeklySessions: 1086,
      seatsInUse,
      seatsTotal,
      openRequests: requestsDb.length,
      licensedTools,
      topRequests: [...requestsDb].sort((a, b) => b.votes - a.votes),
      sessions: initialSessions,
      groupParticipation,
    };
  },
};

export function resetMockApiState() {
  requestsDb = [...initialRequests];
  votedIdsDb = [];
  ordersDb = [...initialOrders];
  portalsDb = [...initialPortals];
  currentAccount = { ...student };
}
