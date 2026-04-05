import type { Request, Response, NextFunction } from "express";

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const userId = (req.session as Record<string, unknown>)?.userId as number | undefined;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized", message: "You must be logged in" });
    return;
  }
  (req as Request & { userId: number; userRole: string }).userId = userId;
  (req as Request & { userId: number; userRole: string }).userRole = (req.session as Record<string, unknown>)?.userRole as string ?? "user";
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const userRole = (req.session as Record<string, unknown>)?.userRole as string | undefined;
  if (userRole !== "admin") {
    res.status(403).json({ error: "Forbidden", message: "Admin access required" });
    return;
  }
  next();
}
