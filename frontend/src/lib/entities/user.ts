/** Mirrors `UserPublic` in schemas.py: what anyone can see about an author */
export interface User {
  id: number;
  username: string;
  img_file: string | null;
  /** Server-relative path, e.g. `/media/profile_pics/abc.jpg` */
  img_path: string;
}

/** Mirrors `UserPrivate` in schemas.py: returned for yourself (`/users/me`, create, update) */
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
  img_file?: string;
}
