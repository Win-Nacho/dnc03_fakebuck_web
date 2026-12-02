/** A user as the API returns it (never includes the password). */
export interface User {
  id: string;
  /** Always lowercase. */
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  /** ISO 8601, UTC. */
  createdAt: string;
  updatedAt: string;
}
