const crypto = require("crypto");
const db = require("../config/connection");
const utilisateur = require("../models/userModel");
const reinitialisation = require("../models/reinitialisation");
const transporter = require("../config/mailer");


// 1. DEMANDER UNE RÉINITIALISATION


const motDePasseOublie = async (req, res) => {
    try {
        const { email } = req.body;

        // Vérifier l'adresse e-mail
        if (!email || !email.trim()) {
            return res.status(400).json({
                message: "L'adresse e-mail est obligatoire"
            });
        }

        // Rechercher l'utilisateur
        const User = await utilisateur.findUtilisateurByEmail(
            email.trim()
        );

        // Réponse neutre pour protéger les comptes existants
        const message =
            "Si un compte correspond à cette adresse, les instructions seront envoyées.";

        if (!User) {
            return res.status(200).json({ message });
        }

        // Générer un jeton aléatoire
        const token = crypto.randomBytes(32).toString("hex");

        // Calculer son empreinte SHA-256
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Expiration après 15 minutes
        const dateExpiration = new Date(
            Date.now() + 15 * 60 * 1000
        );

        // Enregistrer la demande
        await reinitialisation.creerDemandeReinitialisation(
            User.idUtilisateur,
            tokenHash,
            dateExpiration
        );

        // Construire le lien vers React
        const lienReinitialisation =
            `${process.env.FRONTEND_URL}/reinitialiser-mot-de-passe?token=${encodeURIComponent(token)}`;

        // Envoyer le mail
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email.trim(),
            subject: "Réinitialisation du mot de passe - OriSEN",
            html: `
                <h2>Réinitialisation du mot de passe</h2>

                <p>Vous avez demandé à réinitialiser votre mot de passe.</p>

                <p>
                    <a href="${lienReinitialisation}">
                        Réinitialiser mon mot de passe
                    </a>
                </p>

                <p>Ce lien expire dans 15 minutes.</p>

                <p>Si vous n'êtes pas à l'origine de cette demande,
                vous pouvez ignorer cet e-mail.</p>
            `
        });

        return res.status(200).json({ message });

    } catch (error) {
        console.error(
            "Erreur mot de passe oublié :",
            error
        );

        return res.status(500).json({
            message: "Une erreur serveur est survenue"
        });
    }
};


// RÉINITIALISER LE MOT DE PASSE

const reinitialiserMotDePasse = async (req, res) => {
    let connection;

    try {
        const { token, nouveauMotDePasse } = req.body;

        // Vérifier les champs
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

        // Vérifier la longueur du mot de passe
        if (nouveauMotDePasse.length < 8) {
            return res.status(400).json({
                message: "Le mot de passe doit contenir au moins 8 caractères"
            });
        }

        // Calculer l'empreinte du jeton reçu
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Obtenir une connexion SQL
        connection = await db.getConnection();

        // Démarrer la transaction
        await connection.beginTransaction();

        // Rechercher une demande valide
        const demande =
            await reinitialisation.trouverDemandeParTokenHash(
                tokenHash,
                connection
            );

        if (!demande) {
            await connection.rollback();

            return res.status(400).json({
                message: "Ce lien est invalide ou a expiré"
            });
        }

        // Modifier le mot de passe
        const modification =
            await utilisateur.modifierMotDePasse(
                connection,
                demande.idUtilisateur,
                nouveauMotDePasse
            );

        if (modification !== 1) {
            throw new Error(
                "La modification du mot de passe a échoué"
            );
        }

        // Marquer le jeton comme utilisé
        const resultat =
            await reinitialisation.marquerTokenCommeUtilise(
                demande.id,
                connection
            );

        if (resultat !== 1) {
            throw new Error(
                "Impossible de valider le jeton"
            );
        }

        // Valider les modifications
        await connection.commit();

        return res.status(200).json({
            message: "Votre mot de passe a été réinitialisé avec succès"
        });

    } catch (error) {

        // Annuler en cas d'erreur
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    "Erreur rollback :",
                    rollbackError
                );
            }
        }

        console.error(
            "Erreur réinitialisation :",
            error
        );

        return res.status(500).json({
            message: "Une erreur serveur est survenue"
        });

    } finally {

        // Libérer la connexion
        if (connection) {
            connection.release();
        }
    }
};



module.exports = { motDePasseOublie, reinitialiserMotDePasse };
