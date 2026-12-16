const express = require('express')

const db = require('../config/connection')

//creation d'un utilisateur
const createUser = async (utilisateur) =>{
    const [result] = await db.query(`INSERT INTO utilisateur(nom, prenom, email, motDePasse) VALUES(?, ?, ?, ?)`,
                    [
        utilisateur.nom,
        utilisateur.prenom,
        utilisateur.email,
        utilisateur.motDePasse
    ])

    return result;
}

//rechercher un utilisateur par son email
const findUtilisateurByEmail = async (email) =>{
    const [result] = await db.query(`SELECT * FROM utilisateur WHERE email = ?`, [email]);

    return result[0];
}

//rechercher un utilisateur par son id
const findUtilisateurByID = async (idUttilisateur) =>{
    const [result] = await db.query (`SELECT idUtilisateur, nom, prenom, email FROM utilisateur 
                        WHERE idUtilisateur = ?`, [idUttilisateur]);

    return result[0]
}

//rechercher Tout les utilisateurs
const getAllUtilisateur = async () =>{
    const [result] = await db.query(`SELECT * FROM utilisateur`);

   return result; 
}

//mettre a jour un utilisateur
const updateUtilisateur = async (idUttilisateur, utilisateur) =>{
    const [result] = await db.query(`UPDATE utilisateur 
                SET nom = ?,
                    prenom = ?,
                    email = ?,
                    motDePasse = ?
                    WHERE idUtilisateur = ?`,
       [ utilisateur.nom, 
        utilisateur.prenom,
        utilisateur.email,
        utilisateur.motDePasse,
        idUttilisateur ])

        return result;  
}

//supprimer un utilisateur
const deleteUser = async (idUttilisateur) =>{

    const [result] = await db.query( `DELETE FROM utilisateur WHERE idUtilisateur = ?`, 
        [idUttilisateur])
    return result
}

module.exports = {createUser, 
                findUtilisateurByEmail,
                findUtilisateurByID, 
                getAllUtilisateur,
                updateUtilisateur,
                deleteUser}