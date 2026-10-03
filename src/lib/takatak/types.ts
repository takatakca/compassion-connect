// Shared TAKATAK adapter types (browser-safe; no secrets).
export type TakatakProvider = "email_otp" | "google" | "sms";

export type TakatakResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: "NOT_CONFIGURED" | "TIMEOUT" | "HTTP_ERROR" | "NETWORK_ERROR" | "INVALID_RESPONSE"; message: string; status?: number };

/** Public, non-secret view of the integration state. */
export interface TakatakPublicStatus {
  /** True only once a real TAKATAK auth handoff URL is configured. Never inferred. */
  authConfigured: boolean;
  /** True only once API base URL + integration id + secret are all present. */
  apiConfigured: boolean;
  loginUrl: string | null;
  signupUrl: string | null;
  /** Providers TAKATAK has officially enabled. Empty until configured. */
  providers: TakatakProvider[];
}

export interface IdentityResolveInput {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  preferredLanguage?: "en" | "fr";
}

export interface IdentityResolveOutput {
  masterCustomerId: string;
  relationshipId: string;
  workspaceId?: string;
}

/** Contract every auth implementation must satisfy, so REVERS can switch to TAKATAK without a rebuild. */
export interface AuthAdapter {
  readonly kind: "takatak" | "revers_preview";
  startLogin(returnTo?: string): Promise<void> | void;
  startSignup(returnTo?: string): Promise<void> | void;
  exchangeAuthorization(code: string): Promise<TakatakResult<{ userId: string }>>;
  refreshAuthorization(): Promise<TakatakResult<null>>;
  getCurrentIdentity(): Promise<{ userId: string; email: string | null } | null>;
  logout(): Promise<void>;
}
