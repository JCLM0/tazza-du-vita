import { createApp } from "./app.js";
import { getPort } from "./config.js";

const port = getPort();
const app = createApp();

app.listen(port, () => {
    console.log(`Servidor de Tazza Du Vita escuchando en http://localhost:${port}`);
});
