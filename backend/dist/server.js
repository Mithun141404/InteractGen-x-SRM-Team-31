import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
const port = process.env.PORT || 4000;
app.listen(Number(port), "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
});
//# sourceMappingURL=server.js.map