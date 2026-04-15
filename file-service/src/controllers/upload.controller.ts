import type { Request, Response } from "express";
import { formParser } from "../lib/upload.ts";

export async function uploadFile(req: Request, res: Response): Promise<void> {
  const [fields, files] = await formParser.parse(req);

  console.log(JSON.stringify(fields, null, 2));
  console.log(JSON.stringify(files, null, 2));

  const filesToSave = Object.entries(files).flatMap(
    ([key, files]) => files || [],
  );

  res.json({ data: filesToSave });
}
