export type User = {
  name: string;
  phone: string;
  role: "user" | "captain";
  password: string;
};

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: "user" | "captain";
      };
    }
  }
}
