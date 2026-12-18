
const crypto = require("crypto");
const bcrypt = require("bcrypt");

const db = require("../config/connection");
const userModel = require("../models/userModel");
const reinitialisation = require("../models/reinitialisation");
const transporter = require("../config/mailer");


// ==================================================
// 1. CHANGER LE MOT DE PASSE (UTILISATEUR CONNECTÉ)
// ==================================================

const changerMotDePasse = async (req, res) => {
    let connection;

    try {
        const { ancienMotDePasse, nouveauMotDePasse } = req.body;

        if (!ancienMotDePasse || !nouveauMotDePasse) {
            return res.status(400).json({
                message: "Tous les champs sont obligatoires"
            });
        }

        if (nouveauMotDePasse.length < 8) {
            return res.status(400).json({
                message: "Le nouveau mot de passe doit contenir au moins 8 caractères"
            });
        }

        // Identifiant récupéré depuis le middleware JWT
        const idUtilisateur = req.userId;

        // Récupérer le hash actuel
        const utilisateur = await userModel.findMotDePasseByID(
            idUtilisateur
        );

        if (!utilisateur) {
            return res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }

        // Vérifier l'ancien mot de passe
        const motDePasseValide = await bcrypt.compare(
            ancienMotDePasse,
            utilisateur.motDePasse
        );

        if (!motDePasseValide) {
            return res.status(400).json({
                message: "L'ancien mot de passe est incorrect"
            });
        }

        // Modifier le mot de passe
        connection = await db.getConnection();

        const resultat = await userModel.updatePassWord(
            connection,
            idUtilisateur,
            nouveauMotDePasse
        );

        if (resultat !== 1) {
            throw new Error("La modification du mot de passe a échoué");
        }

        return res.status(200).json({
            message: "Votre mot de passe a été modifié avec succès"
        });

    } catch (error) {
        console.error("Erreur changement mot de passe :", error);

        return res.status(500).json({
            message: "Une erreur est survenue lors du changement de mot de passe"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// ======================================
// 2. MOT DE PASSE OUBLIÉ
// ======================================

const motDePasseOublie = async (req, res) => {
    try {
        const { email } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "L'adresse e-mail est obligatoire"
            });
        }

        const utilisateur = await userModel.findUtilisateurByEmail(
            email.trim()
        );

        const message =
            "Si un compte correspond à cette adresse, les instructions seront envoyées.";

        if (!utilisateur) {
            return res.status(200).json({ message });
        }

        // Générer un jeton aléatoire
        const token = crypto.randomBytes(32).toString("hex");

        // Enregistrer uniquement son hash dans la base de données
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Expiration après 15 minutes
        const dateExpiration = new Date(Date.now() + 15 * 60 * 1000);

        await reinitialisation.creerDemandeReinitialisation(
            utilisateur.idUtilisateur,
            tokenHash,
            dateExpiration
        );

        if (!process.env.FRONTEND_URL) {
            throw new Error("FRONTEND_URL est absent du fichier .env");
        }

        const lienReinitialisation =
            `${process.env.FRONTEND_URL}/réinitialisePassword${encodeURIComponent(token)}`;

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email.trim(),
            subject: "Réinitialisation du mot de passe - OriSEN",
            html: `
                <h2>Réinitialisation du mot de passe</h2>

                <p>Vous avez demandé à réinitialiser votre mot de passe OriSEN.</p>

                <p>
                    <a href="${lienReinitialisation}">
                        Réinitialiser mon mot de passe
                    </a>
                </p>

                <p>Ce lien expire dans 15 minutes.</p>

                <p>Si vous n'êtes pas à l'origine de cette demande,
                ignorez cet e-mail.</p>
            `
        });

        return res.status(200).json({ message });

    } catch (error) {
        console.error("Erreur mot de passe oublié :", error);

        return res.status(500).json({
            message: "Une erreur est survenue lors de l'envoi de l'e-mail"
        });
    }
};


// ======================================
// 3. RÉINITIALISER LE MOT DE PASSE
// ======================================

const reinitialiserMotDePasse = async (req, res) => {
    let connection;
    let transactionCommencee = false;

    try {
        const { token, nouveauMotDePasse } = req.body;

        if (
            typeof token !== "string" ||
            !token ||
            typeof nouveauMotDePasse !== "string" ||
            !nouveauMotDePasse
        ) {
            return res.status(400).json({
                message: "Le jeton et le nouveau mot de passe sont obligatoires"
            });
        }

        if (nouveauMotDePasse.length < 8) {
            return res.status(400).json({
                message: "Le mot de passe doit contenir au moins 8 caractères"
            });
        }

        // Hasher le jeton reçu
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        connection = await db.getConnection();

        await connection.beginTransaction();
        transactionCommencee = true;

        // Vérifier le jeton
        const demande =
            await reinitialisation.trouverDemandeParTokenHash(
                tokenHash,
                connection
            );

        if (!demande) {
            await connection.rollback();
            transactionCommencee = false;

            return res.status(400).json({
                message: "Ce lien est invalide ou a expiré"
            });
        }

        // Enregistrer le nouveau mot de passe
        const resultat = await userModel.updatePassWord(
            connection,
            demande.idUtilisateur,
            nouveauMotDePasse
        );

        if (resultat !== 1) {
            throw new Error("La modification du mot de passe a échoué");
        }

        // Marquer le jeton comme utilisé
        const jetonUtilise =
            await reinitialisation.marquerTokenCommeUtilise(
                demande.id,
                connection
            );

        if (jetonUtilise !== 1) {
            throw new Error("Impossible de valider le jeton");
        }

        await connection.commit();
        transactionCommencee = false;

        return res.status(200).json({
            message: "Votre mot de passe a été réinitialisé avec succès"
        });

    } catch (error) {

        if (connection && transactionCommencee) {
            await connection.rollback();
        }

        console.error("Erreur réinitialisation :", error);

        return res.status(500).json({
            message: "Une erreur est survenue lors de la réinitialisation"
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


module.exports = {
    changerMotDePasse,
    motDePasseOublie,
    reinitialiserMotDePasse
};
