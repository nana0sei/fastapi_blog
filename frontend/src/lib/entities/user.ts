/** Mirrors `UserPublic` in schemas.py: what anyone can see about an author */
export interface User {
  id: number;
  username: string;
  /** Filename of the uploaded picture, or null if there's none */
  img_file: string | null;
  /** Absolute S3 URL when `img_file` is set, otherwise a placeholder path that isn't served */
  img_path: string;
}

/** Mirrors `UserPrivate` in schemas.py: returned for yourself (`/users/me`, create, update, picture changes) */
export interface UserPrivate extends User {
  email: string;
}

/** Mirrors `UserCreate` in schemas.py */
export interface UserCreate {
  username: string;
  email: string;
  password: string;
}

/** Mirrors `UserUpdate` in schemas.py: send only the fields that change */
export interface UserUpdate {
  username?: string;
  email?: string;
}

/** Mirrors `PaginatedUserResponse` in schemas.py (`GET /api/users`) */
export interface PaginatedUsers {
  users: User[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}
