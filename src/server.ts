import express from "express";
import path from "path";

const app = express();
const portArg = process.argv.find((_, i, a) => a[i - 1] === "--port");
const PORT = portArg ?? process.env.PORT ?? "3000";

app.use(express.static(path.join(__dirname, "../public")));

app.listen(PORT, () => {
  console.log(`rise running at http://localhost:${PORT}`);
});
