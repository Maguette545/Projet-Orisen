const {createAdmin} = require("./config/IDadmin")
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

const connection = require("./config/connection");
const routers = require("./router/routers");

const app = express();
const port = 8080;

app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());

// Seuls les logos des établissements sont accessibles publiquement
app.use(
    "/uploads/etablissements/logos",
    express.static(
        path.join(__dirname, "uploads/etablissements/logos")
    )
);

// Images des annonces (si elles sont publiques)
app.use(
    "/uploads/annonces",
    express.static(
        path.join(__dirname, "uploads/annonces")
    )
);

app.use(express.urlencoded({ extended: true }));
//route test 
app.get("/", (req, res) => {
    res.send("Le serveur OriSEN fonctionne !");
});

//route API
app.use("/api", routers);

const startServer = async () => {
    try {
        await createAdmin();

       app.listen(port, () => {
        console.log(`Serveur est connecte sur le port :${port}`);
    });

    } catch (error) {
        console.error("Erreur au démarrage :", error);
    }
};

startServer();


