require("dotenv").config();

const bcrypt = require("bcrypt");
const db = require("./config/connection"); // À adapter à ton projet

const reinitialiserAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error("Email ou mot de passe admin absent du .env");
        }

        // Rechercher le compte administrateur
        const [admin] = await db.query(
            `SELECT idUtilisateur
             FROM utilisateur
             WHERE email = ? AND role = 'admin'`,
            [email]
        );

        if (admin.length === 0) {
            console.log("Aucun administrateur trouvé.");
            return;
        }

        // Hacher le nouveau mot de passe
        const hash = await bcrypt.hash(password, 12);

        // Mettre à jour le compte
        const [result] = await db.query(
            `UPDATE utilisateur
             SET motDePasse = ?
             WHERE idUtilisateur = ?`,
            [hash, admin[0].idUtilisateur]
        );

        console.log("Mise à jour effectuée :", result.affectedRows);

    } catch (error) {
        console.error("Erreur :", error.message);
    } finally {
        await db.end();
    }
};

reinitialiserAdmin();