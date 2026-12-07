export interface AuthUser {
  id: string;
  loginId: string;
  name: string;
  email: string;
}

export interface AuthCompany {
  id: string;
  name: string;
}

export interface AuthSession {
  user: AuthUser;
  company: AuthCompany | null;
  /** Buildesk bearer token when Login/Token returns one */
  accessToken: string | null;
  /** Explicit project allow-list when Login returns one */
  projectIds: string[];
  loggedInAt: string;
}

export interface LoginResult {
  session: AuthSession;
  raw: unknown;
}
