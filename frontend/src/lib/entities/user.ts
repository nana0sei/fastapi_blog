/** Mirrors `UserResponse` in schemas.py */
export interface User {
  id: number;
  username: string;
  email: string;
  img_file: string | null;
  /** Server-relative path, e.g. `/media/profile_pics/abc.jpg` */
  img_path: string;
}

/** Mirrors `UserCreate` in schemas.py */
export interface UserCreate {
  username: string;
  email: string;
}
