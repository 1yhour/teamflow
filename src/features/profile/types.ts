/**
 * Local profile domain type until database types are generated.
 * Keep this in sync with the public.profiles table.
 */
export interface Profile {
  id: string;
  displayName: string;
  /** Storage path in the private avatars bucket, not a public URL. */
  avatarPath: string | null;
  createdAt: string;
  updatedAt: string;
}
