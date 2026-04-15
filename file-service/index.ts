import app from "./src/app.js";
import process from "node:process";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`File upload service listening https://localhost:${PORT}`);
});
