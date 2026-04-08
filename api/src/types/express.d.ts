import type { Role } from "../models/index.ts";

declare global {
  namespace Express {
    interface Request {
      user: {
        id: number;
        role: Role;
      };
    }
  }
}

export {};
