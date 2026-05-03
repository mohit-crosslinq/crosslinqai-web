import {
  SendOTPResponse,
  VerifyOTPResponse,
  AuthResponse,
  Firm,
  FirmRole,
  FirmSettings,
  OrgUnit,
  Team,
  User,
  UserStatus,
  Agent,
  AgentCreatePayload,
  Session,
  Call,
  Model,
  ModelBlacklistEntry,
  Wallet,
  Transaction,
  Invitation,
  OUDashboardMetrics,
  TeamDashboardMetrics,
  IndividualDashboardMetrics,
  Budget,
  ApiResponse,
} from "./types";
import { delay } from "./utils";
import {
  mockFirm,
  mockOrgUnits,
  mockTeams,
  mockUsers,
  mockAgents,
  mockSessions,
  mockCalls,
  mockModels,
  mockBlacklist,
  mockWallet,
  mockTransactions,
  mockInvitations,
  mockOUDashboard,
  mockTeamDashboard,
  mockIndividualDashboard,
  mockBudgets,
} from "./mock-data";

const MOCK_DELAY = 400;

// ── AUTH ──
export async function apiSendOTP(email: string): Promise<SendOTPResponse> {
  await delay(MOCK_DELAY);
  return { success: true, expires_in: 300, attempt_remaining: 3 };
}

export async function apiVerifyOTP(
  email: string,
  otp: string
): Promise<VerifyOTPResponse> {
  await delay(MOCK_DELAY);
  const user = mockUsers[0];
  return {
    token: "mock-jwt-token",
    refresh_token: "mock-refresh-token",
    user,
    firm: mockFirm,
  };
}

export async function apiSignup(data: {
  company_name: string;
  name: string;
  email: string;
  org_size?: string;
  use_case?: string;
  budget?: number;
}): Promise<AuthResponse> {
  await delay(MOCK_DELAY);
  const user = mockUsers[0];
  return {
    token: "mock-jwt-token",
    refresh_token: "mock-refresh-token",
    user,
    firm: mockFirm,
  };
}

export async function apiSSOLogin(
  provider: string,
  code: string
): Promise<AuthResponse> {
  await delay(MOCK_DELAY);
  const user = mockUsers[0];
  return {
    token: "mock-jwt-token",
    refresh_token: "mock-refresh-token",
    user,
    firm: mockFirm,
  };
}

export async function apiRefreshToken(
  refreshToken: string
): Promise<{ token: string; refresh_token: string }> {
  await delay(MOCK_DELAY);
  return { token: "new-mock-jwt-token", refresh_token: "new-mock-refresh-token" };
}

export async function apiAcceptInvite(
  inviteToken: string,
  name: string
): Promise<AuthResponse> {
  await delay(MOCK_DELAY);
  const user = mockUsers[8];
  return {
    token: "mock-jwt-token",
    refresh_token: "mock-refresh-token",
    user: { ...user, status: "ACTIVE", name },
    firm: mockFirm,
  };
}

// ── FIRM ──
export async function apiGetFirm(firmId: string): Promise<Firm> {
  await delay(MOCK_DELAY);
  return mockFirm;
}

export async function apiUpdateFirm(
  firmId: string,
  data: Partial<{ name: string; settings: Partial<FirmSettings> }>
): Promise<Firm> {
  await delay(MOCK_DELAY);
  return { ...mockFirm, ...data, settings: { ...mockFirm.settings, ...data.settings } };
}

// ── ORG UNITS ──
export async function apiGetOrgUnits(): Promise<ApiResponse<OrgUnit[]>> {
  await delay(MOCK_DELAY);
  return { data: mockOrgUnits };
}

export async function apiGetOrgUnit(id: string): Promise<OrgUnit> {
  await delay(MOCK_DELAY);
  const ou = mockOrgUnits.find((o) => o.id === id);
  if (!ou) throw new Error("Org unit not found");
  return ou;
}

export async function apiCreateOrgUnit(data: {
  name: string;
  parent_ou_id?: string;
  description?: string;
  budget_allocated_cents?: number;
}): Promise<OrgUnit> {
  await delay(MOCK_DELAY);
  const newOU: OrgUnit = {
    id: `ou_new_${Date.now()}`,
    firm_id: "firm_01",
    name: data.name,
    slug: data.name.toLowerCase().replace(/\s+/g, "-"),
    parent_ou_id: data.parent_ou_id || null,
    description: data.description || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    deleted_at: null,
    team_count: 0,
    agent_count: 0,
    member_count: 0,
    budget: data.budget_allocated_cents
      ? {
          allocated_cents: data.budget_allocated_cents,
          consumed_cents: 0,
          remaining_cents: data.budget_allocated_cents,
          consumed_pct: 0,
          period: "monthly",
        }
      : null,
  };
  return newOU;
}

export async function apiUpdateOrgUnit(
  id: string,
  data: Partial<{ name: string; description: string }>
): Promise<OrgUnit> {
  await delay(MOCK_DELAY);
  const ou = mockOrgUnits.find((o) => o.id === id);
  if (!ou) throw new Error("Org unit not found");
  return { ...ou, ...data };
}

export async function apiDeleteOrgUnit(id: string): Promise<{ deleted: boolean }> {
  await delay(MOCK_DELAY);
  return { deleted: true };
}

// ── TEAMS ──
export async function apiGetTeams(orgUnitId?: string): Promise<ApiResponse<Team[]>> {
  await delay(MOCK_DELAY);
  const filtered = orgUnitId
    ? mockTeams.filter((t) => t.org_unit_id === orgUnitId)
    : mockTeams;
  return { data: filtered };
}

export async function apiGetTeam(id: string): Promise<Team> {
  await delay(MOCK_DELAY);
  const team = mockTeams.find((t) => t.id === id);
  if (!team) throw new Error("Team not found");
  return team;
}

export async function apiCreateTeam(data: {
  org_unit_id: string;
  name: string;
  owner_user_id: string;
  budget_allocated_cents?: number;
}): Promise<Team> {
  await delay(MOCK_DELAY);
  const newTeam: Team = {
    id: `team_new_${Date.now()}`,
    org_unit_id: data.org_unit_id,
    name: data.name,
    slug: data.name.toLowerCase().replace(/\s+/g, "-"),
    owner_user_id: data.owner_user_id,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    deleted_at: null,
    member_count: 1,
    agent_count: 0,
    budget: data.budget_allocated_cents
      ? {
          allocated_cents: data.budget_allocated_cents,
          consumed_cents: 0,
          remaining_cents: data.budget_allocated_cents,
          consumed_pct: 0,
          period: "monthly",
        }
      : null,
  };
  return newTeam;
}

export async function apiUpdateTeam(
  id: string,
  data: Partial<{ name: string; owner_user_id: string }>
): Promise<Team> {
  await delay(MOCK_DELAY);
  const team = mockTeams.find((t) => t.id === id);
  if (!team) throw new Error("Team not found");
  return { ...team, ...data };
}

export async function apiDeleteTeam(id: string): Promise<{ deleted: boolean }> {
  await delay(MOCK_DELAY);
  return { deleted: true };
}

export async function apiAddTeamMember(
  teamId: string,
  data: { user_id: string; role: string }
): Promise<void> {
  await delay(MOCK_DELAY);
}

export async function apiRemoveTeamMember(
  teamId: string,
  userId: string
): Promise<void> {
  await delay(MOCK_DELAY);
}

export async function apiUpdateTeamMember(
  teamId: string,
  userId: string,
  data: { role: string }
): Promise<void> {
  await delay(MOCK_DELAY);
}

// ── USERS ──
export async function apiGetUsers(params?: {
  ou_id?: string;
  team_id?: string;
  status?: string;
}): Promise<ApiResponse<User[]>> {
  await delay(MOCK_DELAY);
  return { data: mockUsers };
}

export async function apiGetUser(id: string): Promise<User> {
  await delay(MOCK_DELAY);
  const user = mockUsers.find((u) => u.id === id);
  if (!user) throw new Error("User not found");
  return user;
}

export async function apiGetCurrentUser(): Promise<User> {
  await delay(MOCK_DELAY);
  return mockUsers[0];
}

export async function apiUpdateUser(
  id: string,
  data: Partial<{ name: string; status: UserStatus; firm_role: FirmRole }>
): Promise<User> {
  await delay(MOCK_DELAY);
  const user = mockUsers.find((u) => u.id === id);
  if (!user) throw new Error("User not found");
  return { ...user, ...data };
}

export async function apiInviteUsers(data: {
  emails: string[];
  entity_type: string;
  entity_id: string;
  membership_role: string;
}): Promise<Invitation[]> {
  await delay(MOCK_DELAY);
  return data.emails.map((email, i) => ({
    id: `inv_new_${i}`,
    firm_id: "firm_01",
    invited_by_user_id: "user_01",
    email,
    entity_type: data.entity_type as "org_unit" | "team",
    entity_id: data.entity_id,
    membership_role: data.membership_role as "OWNER" | "MANAGER" | "VIEWER",
    token: `inv_token_${i}`,
    status: "pending",
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 7 * 86400000).toISOString(),
    accepted_at: null,
  }));
}

// ── AGENTS ──
export async function apiGetAgents(params?: {
  scope_type?: string;
  scope_id?: string;
  status?: string;
}): Promise<ApiResponse<Agent[]>> {
  await delay(MOCK_DELAY);
  let filtered = mockAgents;
  if (params?.scope_type && params?.scope_id) {
    filtered = filtered.filter(
      (a) => a.scope_type === params.scope_type && a.scope_id === params.scope_id
    );
  }
  if (params?.status) {
    filtered = filtered.filter((a) => a.status === params.status);
  }
  return { data: filtered };
}

export async function apiGetAgent(id: string): Promise<Agent> {
  await delay(MOCK_DELAY);
  const agent = mockAgents.find((a) => a.id === id);
  if (!agent) throw new Error("Agent not found");
  return agent;
}

export async function apiCreateAgent(
  data: AgentCreatePayload
): Promise<{ agent: Agent; api_key: string }> {
  await delay(MOCK_DELAY);
  const agent: Agent = {
    id: `ag_new_${Date.now()}`,
    firm_id: "firm_01",
    name: data.name,
    slug: data.slug,
    description: data.description,
    scope_type: data.scope_type,
    scope_id: data.scope_id,
    owner_user_id: "user_01",
    agent_id: `ag_${Math.random().toString(36).substring(2, 15)}`,
    model_mode: data.model_mode,
    model_whitelist: data.model_whitelist || null,
    model_blacklist: data.model_blacklist || [],
    budget_limit_cents: data.budget_limit_cents,
    budget_period: data.budget_period as Agent["budget_period"],
    budget_alert_pct: data.budget_alert_pct,
    status: "active",
    api_key_prefix: "cl_ag_nw",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    calls_today: 0,
    calls_this_month: 0,
    tokens_this_month: 0,
    cost_this_month_cents: 0,
    budget_consumed_pct: 0,
  };
  return { agent, api_key: "cl_ag_nw" + Math.random().toString(36).substring(2, 30) };
}

export async function apiUpdateAgent(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    model_mode: string;
    model_whitelist: string[];
    model_blacklist: string[];
    budget_limit_cents: number;
    budget_alert_pct: number;
    status: string;
  }>
): Promise<Agent> {
  await delay(MOCK_DELAY);
  const agent = mockAgents.find((a) => a.id === id);
  if (!agent) throw new Error("Agent not found");
  return { ...agent, ...data } as Agent;
}

export async function apiDeleteAgent(id: string): Promise<{ deleted: boolean }> {
  await delay(MOCK_DELAY);
  return { deleted: true };
}

export async function apiRotateAgentKey(
  id: string,
  gracePeriodSeconds?: number
): Promise<{ agent_id: string; new_api_key: string; old_key_revoked_at: string }> {
  await delay(MOCK_DELAY);
  return {
    agent_id: mockAgents[0].agent_id,
    new_api_key: "cl_ag_rt" + Math.random().toString(36).substring(2, 30),
    old_key_revoked_at: new Date(
      Date.now() + (gracePeriodSeconds || 300) * 1000
    ).toISOString(),
  };
}

// ── SESSIONS ──
export async function apiGetSessions(params?: {
  agent_id?: string;
  status?: string;
}): Promise<ApiResponse<Session[]>> {
  await delay(MOCK_DELAY);
  let filtered = [...mockSessions];
  if (params?.agent_id) filtered = filtered.filter((s) => s.agent_id === params.agent_id);
  if (params?.status) filtered = filtered.filter((s) => s.status === params.status);
  return { data: filtered };
}

export async function apiGetSession(id: string): Promise<Session> {
  await delay(MOCK_DELAY);
  const session = mockSessions.find((s) => s.id === id);
  if (!session) throw new Error("Session not found");
  return session;
}

export async function apiGetSessionUsageReport(
  id: string
): Promise<{ session: Session; calls: Call[]; summary: Record<string, unknown> }> {
  await delay(MOCK_DELAY);
  const session = mockSessions.find((s) => s.id === id);
  if (!session) throw new Error("Session not found");
  return {
    session,
    calls: mockCalls.filter((c) => c.session_id === id),
    summary: { total_tokens: session.total_tokens, total_cost: session.total_cost_cents },
  };
}

// ── CALLS / TELEMETRY ──
export async function apiGetCalls(params?: {
  agent_id?: string;
  model?: string;
  status?: string;
  time_from?: string;
  time_to?: string;
  search?: string;
  page?: number;
  per_page?: number;
}): Promise<ApiResponse<Call[]>> {
  await delay(MOCK_DELAY);
  let filtered = [...mockCalls];
  if (params?.agent_id) filtered = filtered.filter((c) => c.agent_id === params.agent_id);
  if (params?.model) filtered = filtered.filter((c) => c.model_used === params.model);
  if (params?.status) filtered = filtered.filter((c) => c.status === params.status);
  if (params?.search) {
    const s = params.search.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.id.toLowerCase().includes(s) ||
        c.model_used.toLowerCase().includes(s) ||
        (c.error_message && c.error_message.toLowerCase().includes(s))
    );
  }
  return { data: filtered, pagination: { page: 1, per_page: 20, total: filtered.length, total_pages: 1 } };
}

export async function apiGetCall(callId: string): Promise<Call> {
  await delay(MOCK_DELAY);
  const call = mockCalls.find((c) => c.id === callId);
  if (!call) throw new Error("Call not found");
  return call;
}

// ── DASHBOARDS ──
export async function apiGetOUDashboard(
  ouId: string,
  period?: string
): Promise<OUDashboardMetrics> {
  await delay(MOCK_DELAY);
  return mockOUDashboard;
}

export async function apiGetTeamDashboard(
  teamId: string,
  period?: string
): Promise<TeamDashboardMetrics> {
  await delay(MOCK_DELAY);
  return mockTeamDashboard;
}

export async function apiGetIndividualDashboard(
  userId: string,
  period?: string
): Promise<IndividualDashboardMetrics> {
  await delay(MOCK_DELAY);
  return mockIndividualDashboard;
}

// ── MODELS ──
export async function apiGetModels(): Promise<Model[]> {
  await delay(MOCK_DELAY);
  return mockModels;
}

export async function apiGetBlacklist(params?: {
  entity_type?: string;
  entity_id?: string;
}): Promise<ModelBlacklistEntry[]> {
  await delay(MOCK_DELAY);
  return mockBlacklist;
}

export async function apiAddToBlacklist(data: {
  entity_type: string;
  entity_id: string;
  model_id: string;
  reason?: string;
}): Promise<ModelBlacklistEntry> {
  await delay(MOCK_DELAY);
  return {
    id: `bl_new_${Date.now()}`,
    firm_id: "firm_01",
    entity_type: data.entity_type as "firm" | "org_unit" | "team",
    entity_id: data.entity_id,
    model_id: data.model_id,
    added_by_user_id: "user_01",
    reason: data.reason || null,
    created_at: new Date().toISOString(),
  };
}

export async function apiRemoveFromBlacklist(
  id: string
): Promise<{ deleted: boolean }> {
  await delay(MOCK_DELAY);
  return { deleted: true };
}

// ── WALLET ──
export async function apiGetWallet(): Promise<Wallet> {
  await delay(MOCK_DELAY);
  return mockWallet;
}

export async function apiPurchaseCredits(data: {
  amount_cents: number;
  currency: string;
}): Promise<{ order_id: string; amount: number; currency: string; pg_key_id: string }> {
  await delay(MOCK_DELAY);
  return {
    order_id: `order_${Date.now()}`,
    amount: data.amount_cents,
    currency: data.currency,
    pg_key_id: "rzp_test_mock_key",
  };
}

export async function apiVerifyPayment(data: {
  pg_payment_id: string;
  pg_order_id: string;
  pg_signature: string;
}): Promise<{ success: boolean; wallet: Wallet; transaction: Transaction }> {
  await delay(MOCK_DELAY);
  return {
    success: true,
    wallet: {
      ...mockWallet,
      balance_cents: mockWallet.balance_cents + 1000000,
      lifetime_purchased_cents: mockWallet.lifetime_purchased_cents + 1000000,
    },
    transaction: {
      id: `txn_new_${Date.now()}`,
      firm_id: "firm_01",
      type: "purchase",
      amount_cents: 1000000,
      balance_before_cents: mockWallet.balance_cents,
      balance_after_cents: mockWallet.balance_cents + 1000000,
      description: "Credit purchase via Razorpay",
      payment_gateway: "razorpay",
      pg_transaction_id: data.pg_payment_id,
      status: "completed",
      metadata: {},
      created_at: new Date().toISOString(),
    },
  };
}

export async function apiGetTransactions(params?: {
  page?: number;
  per_page?: number;
}): Promise<ApiResponse<Transaction[]>> {
  await delay(MOCK_DELAY);
  return { data: mockTransactions, pagination: { page: 1, per_page: 20, total: mockTransactions.length, total_pages: 1 } };
}

// ── BUDGETS ──
export async function apiGetBudgets(params?: {
  entity_type?: string;
  entity_id?: string;
}): Promise<Budget[]> {
  await delay(MOCK_DELAY);
  return mockBudgets;
}

export async function apiCreateBudget(data: {
  entity_type: string;
  entity_id: string;
  allocated_cents: number;
  period: string;
  alert_threshold_pct: number;
}): Promise<Budget> {
  await delay(MOCK_DELAY);
  return {
    id: `bud_new_${Date.now()}`,
    firm_id: "firm_01",
    entity_type: data.entity_type as Budget["entity_type"],
    entity_id: data.entity_id,
    allocated_cents: data.allocated_cents,
    consumed_cents: 0,
    period: data.period,
    alert_threshold_pct: data.alert_threshold_pct,
    starts_at: new Date().toISOString(),
    ends_at: new Date(Date.now() + 30 * 86400000).toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    remaining_cents: data.allocated_cents,
    consumed_pct: 0,
  };
}

export async function apiUpdateBudget(
  id: string,
  data: Partial<{ allocated_cents: number; alert_threshold_pct: number }>
): Promise<Budget> {
  await delay(MOCK_DELAY);
  const budget = mockBudgets.find((b) => b.id === id);
  if (!budget) throw new Error("Budget not found");
  return { ...budget, ...data };
}

// ── SETTINGS ──
export async function apiGetSettings(): Promise<FirmSettings> {
  await delay(MOCK_DELAY);
  return mockFirm.settings;
}

export async function apiUpdateSettings(
  data: Partial<FirmSettings>
): Promise<FirmSettings> {
  await delay(MOCK_DELAY);
  return { ...mockFirm.settings, ...data };
}
