const express = require('express')
const db = require('../config/connection')
const bcrypt = require('bcrypt')
const user = require('../models/userModel')
const Token = require('../controllers/Authen')
require("dotenv").config()


const createAdmin = async () => {
    try {
        const { ADMIN_PRENOM, ADMIN_NOM, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_ROLE } = process.env;

        if ( !ADMIN_PRENOM || !ADMIN_NOM || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_ROLE !== "admin") {
            throw new Error("Configuration administrateur invalide");
        }

        // Vérifier si le compte existe déjà
        const [adminExist] = await db.query(
            `SELECT idUtilisateur FROM utilisateur WHERE email = ?`, [ADMIN_EMAIL]
        );

        if (adminExist.length > 0) {
            console.log("Le compte administrateur existe déjà.");
            return;
        }

        // Hacher le mot de passe
        const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

        // Créer le compte administrateur
        await db.query(
            `INSERT INTO utilisateur
            (nom, prenom, email, motDePasse, role) VALUES (?, ?, ?, ?, ?)`,
            [ ADMIN_NOM, ADMIN_PRENOM, ADMIN_EMAIL, passwordHash, ADMIN_ROLE ]
        );

        console.log("Compte administrateur créé avec succès.");

    } catch (error) {
        console.error("Erreur création admin :", error.message);
    }
};
const loginAdmin = async (req, res) => {
    try {
        const { email, motDePasse } = req.body;

        // Recherche de l'administrateur
        const User = await user.findUtilisateurByEmail(email);

        if (!User) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        // Vérification du rôle
        if (User.role !== "admin") {
            return res.status(403).json({
                message: "Accès réservé aux administrateurs"
            });
        }

        // Vérification du mot de passe
        const passwordValide = await bcrypt.compare(
            motDePasse,
            User.motDePasse
        );

        if (!passwordValide) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        // Création du token
        const token = Token.createToken(
            User.idUtilisateur,
            User.email,
            User.role
        );

        return res.status(200).json({
            message: "Connexion réussie",
            token,
            User: {
                id: User.idUtilisateur,
                email: User.email,
                role: User.role
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Erreur serveur"
        });
    }
};

module.exports = {createAdmin, loginAdmin}