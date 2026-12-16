const crypto = require('crypto');
 const utilisateur = require("../models/userModel")
 const reinitialisation = require("../models/reinitialisation")
 const transporter = require("../config/mailer")



const motDePasseOublie = async (req, res) => {
    try {
        const { email } = req.body;

        // 1. Vérifier que l'e-mail est fourni
        if (!email) {
            return res.status(400).json({
                message: "L'adresse e-mail est obligatoire"
            });
        }

        // 2. Rechercher l'utilisateur
        const User = await utilisateur.findUtilisateurByEmail(email);

        // Réponse neutre pour ne pas révéler les comptes existants
        if (!User) {
            return res.status(200).json({
                message: "Si un compte correspond à cette adresse, les instructions seront envoyées."
            });
        }

        // 3. Générer un jeton aléatoire
        const token = crypto.randomBytes(32).toString('hex');

        // 4. Calculer son empreinte
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // 5. Définir une expiration dans 15 minutes
        const dateExpiration = new Date(Date.now() + 15 * 60 * 1000);

        // 6. Enregistrer la demande
        await reinitialisation.creerDemandeReinitialisation(
            User.idUtilisateur,
            tokenHash,
            dateExpiration
        );
        const lienReinitialisation =
            `http://localhost:8080/reinitialiser-mot-de-passe?token=${token}`;

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Réinitialisation du mot de passe - OriSEN',
            html: `
                <h2>Réinitialisation du mot de passe</h2>
                <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
                <p>
                    <a href="${lienReinitialisation}">
                        Réinitialiser mon mot de passe
                    </a>
                </p>
                <p>Ce lien expire dans 15 minutes.</p>
            `
        });

        // L'envoi du lien par e-mail sera ajouté ensuite.
        // Ne pas envoyer le jeton dans la réponse en production.

        return res.status(200).json({
            message: "Si un compte correspond à cette adresse, les instructions seront envoyées."
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Une erreur serveur est survenue"
        });
    }
};


module.exports = {motDePasseOublie}