// ── FIRM ──
export interface Firm {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  settings: FirmSettings;
  created_at: string;
  updated_at: string;
}

export interface FirmSettings {
  default_budget_currency: "USD" | "INR";
  default_budget_period: "monthly" | "yearly";
  allow_gmail_signup: boolean;
  sso_providers: ("google" | "microsoft" | "github")[];
  rate_limit_per_agent: number;
  max_agents_per_user: number;
}

// ── ORG UNIT ──
export interface OrgUnit {
  id: string;
  firm_id: string;
  name: string;
  slug: string;
  parent_ou_id: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  team_count: number;
  agent_count: number;
  member_count: number;
  budget: BudgetSummary | null;
}

// ── TEAM ──
export interface Team {
  id: string;
  org_unit_id: string;
  name: string;
  slug: string;
  owner_user_id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  member_count: number;
  agent_count: number;
  budget: BudgetSummary | null;
}

// ── USER ──
export interface User {
  id: string;
  firm_id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  firm_role: FirmRole;
  status: UserStatus;
  memberships: Membership[];
  created_at: string;
  updated_at: string;
}

export type FirmRole = "ADMIN" | "MEMBER";
export type UserStatus = "INVITED" | "ACTIVE" | "SUSPENDED";

// ── MEMBERSHIP ──
export interface Membership {
  id: string;
  user_id: string;
  entity_type: EntityType;
  entity_id: string;
  role: MembershipRole;
  created_at: string;
}

export type EntityType = "org_unit" | "team";
export type MembershipRole = "OWNER" | "MANAGER" | "VIEWER";
export type ScopeType = "firm" | "org_unit" | "team" | "individual";

// ── SCOPE ──
export interface ActiveScope {
  type: ScopeType;
  id: string;
  name: string;
}

// ── AGENT ──
export interface Agent {
  id: string;
  firm_id: string;
  name: string;
  slug: string;
  description: string;
  scope_type: ScopeType;
  scope_id: string;
  owner_user_id: string;
  agent_id: string;
  model_mode: "allow_all" | "whitelist";
  model_whitelist: string[] | null;
  model_blacklist: string[];
  budget_limit_cents: number;
  budget_period: "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
  budget_alert_pct: number;
  status: "active" | "paused" | "suspended";
  api_key_prefix: string;
  created_at: string;
  updated_at: string;
  calls_today: number;
  calls_this_month: number;
  tokens_this_month: number;
  cost_this_month_cents: number;
  budget_consumed_pct: number;
}

export interface AgentCreatePayload {
  name: string;
  slug: string;
  description: string;
  scope_type: ScopeType;
  scope_id: string;
  model_mode: "allow_all" | "whitelist";
  model_whitelist?: string[];
  model_blacklist?: string[];
  budget_limit_cents: number;
  budget_period: string;
  budget_alert_pct: number;
}

// ── SESSION ──
export interface Session {
  id: string;
  agent_id: string;
  user_id: string;
  session_token: string;
  metadata: Record<string, unknown>;
  status: "active" | "completed" | "expired";
  started_at: string;
  ended_at: string | null;
  call_count: number;
  total_tokens: number;
  total_cost_cents: number;
}

// ── CALL ──
export interface Call {
  id: string;
  session_id: string;
  agent_id: string;
  model_used: string;
  provider: string;
  tokens_input: number;
  tokens_output: number;
  tokens_total: number;
  cost_cents: number;
  cost_currency: "USD" | "INR";
  latency_ms: number;
  ttft_ms: number | null;
  tps: number | null;
  routing_decision: RoutingDecision | null;
  status: "success" | "error";
  error_message: string | null;
  error_type: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  request_payload?: Record<string, unknown>;
  response_payload?: Record<string, unknown>;
}

export interface RoutingDecision {
  router: string;
  candidates: string[];
  selected: string;
  reason: string;
}

// ── BUDGET ──
export interface Budget {
  id: string;
  firm_id: string;
  entity_type: "firm" | "org_unit" | "team" | "individual" | "agent";
  entity_id: string;
  allocated_cents: number;
  consumed_cents: number;
  period: string;
  alert_threshold_pct: number;
  starts_at: string;
  ends_at: string;
  created_at: string;
  updated_at: string;
  remaining_cents: number;
  consumed_pct: number;
}

export interface BudgetSummary {
  allocated_cents: number;
  consumed_cents: number;
  remaining_cents: number;
  consumed_pct: number;
  period: string;
}

// ── MODEL ──
export interface Model {
  id: string;
  provider: string;
  name: string;
  input_cost_per_million: number;
  output_cost_per_million: number;
  context_window: number;
  capabilities: string[];
}

export interface ModelBlacklistEntry {
  id: string;
  firm_id: string;
  entity_type: "firm" | "org_unit" | "team";
  entity_id: string;
  model_id: string;
  added_by_user_id: string;
  reason: string | null;
  created_at: string;
}

// ── WALLET ──
export interface Wallet {
  balance_cents: number;
  currency: "USD" | "INR";
  lifetime_purchased_cents: number;
  lifetime_consumed_cents: number;
}

export interface Transaction {
  id: string;
  firm_id: string;
  type: "purchase" | "refund" | "usage_deduction" | "credit" | "adjustment";
  amount_cents: number;
  balance_before_cents: number;
  balance_after_cents: number;
  description: string;
  payment_gateway: "razorpay" | "stripe" | null;
  pg_transaction_id: string | null;
  status: "pending" | "completed" | "failed";
  metadata: Record<string, unknown>;
  created_at: string;
}

// ── INVITATION ──
export interface Invitation {
  id: string;
  firm_id: string;
  invited_by_user_id: string;
  email: string;
  entity_type: EntityType;
  entity_id: string;
  membership_role: MembershipRole;
  token: string;
  status: "pending" | "accepted" | "expired" | "declined";
  created_at: string;
  expires_at: string;
  accepted_at: string | null;
}

// ── API REQUEST / RESPONSE ──
export interface ApiResponse<T> {
  data: T;
  pagination?: Pagination;
  meta?: Record<string, unknown>;
}

export interface Pagination {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

// ── DASHBOARD METRICS ──
export interface OUDashboardMetrics {
  total_spend_cents: number;
  spend_change_pct: number;
  active_agents: number;
  total_agents: number;
  teams_with_usage: number;
  total_teams: number;
  avg_cost_per_call_cents: number;
  cost_per_call_change_pct: number;
  spend_by_team: DistributionItem[];
  spend_by_model: DistributionItem[];
  usage_over_time: TimeSeriesPoint[];
  top_agents: TopAgent[];
}

export interface TeamDashboardMetrics {
  team_spend_cents: number;
  active_agents: number;
  active_members: number;
  budget_remaining_cents: number;
  budget_total_cents: number;
  top_agents: TopAgent[];
  spend_by_model: DistributionItem[];
  usage_over_time: TimeSeriesPoint[];
  per_member_usage: PerMemberUsage[];
}

export interface IndividualDashboardMetrics {
  personal_spend_cents: number;
  agent_count: number;
  budget_remaining_cents: number;
  budget_total_cents: number;
  agent_breakdown: AgentBreakdown[];
  daily_spend: TimeSeriesPoint[];
}

export interface DistributionItem {
  name: string;
  value_cents: number;
  percentage: number;
}

export interface TimeSeriesPoint {
  date: string;
  tokens: number;
  cost_cents: number;
  calls: number;
}

export interface TopAgent {
  agent_id: string;
  agent_name: string;
  cost_cents: number;
  calls: number;
  tokens: number;
}

export interface PerMemberUsage {
  user_id: string;
  user_name: string;
  cost_cents: number;
  calls: number;
}

export interface AgentBreakdown {
  agent_id: string;
  agent_name: string;
  cost_cents: number;
  tokens: number;
  calls: number;
  budget_consumed_pct: number;
}

// ── AUTH ──
export interface AuthResponse {
  token: string;
  refresh_token: string;
  user: User;
  firm: Firm;
}

export interface SendOTPResponse {
  success: boolean;
  expires_in: number;
  attempt_remaining: number;
}

export interface VerifyOTPResponse {
  token: string;
  refresh_token: string;
  user: User;
  firm: Firm;
}

// ── TIME FILTER ──
export type TimeRange =
  | "last_24h"
  | "last_7d"
  | "last_30d"
  | "last_90d"
  | "this_month"
  | "last_month"
  | "custom";
