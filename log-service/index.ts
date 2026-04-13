import { app } from "./src/app.ts";
import { process } from "node:process";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`log-service running on http://localhost:${PORT}`);
});
