import formidable from "formidable";
import path from "node:path";
import crypto from "node:crypto";

export const uploadDir = path.join(import.meta.dirname, "../../uploads");

export const formParser = formidable({
  uploadDir,
  createDirsFromUploads: true,
  filename(_, __, part) {
    const extension = path.extname(part.originalFilename || "");
    const currentDate = new Date();
    const newName = crypto.randomBytes(16).toString("hex");
    return `${currentDate.getFullYear()}/${currentDate.getMonth() + 1}/${currentDate.getDate()}/${newName}${extension}`;
  },
});
