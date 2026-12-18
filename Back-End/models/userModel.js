const express = require('express')
const bcrypt = require("bcrypt");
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
                    WHERE idUtilisateur = ?`,
       [ utilisateur.nom, 
        utilisateur.prenom,
        utilisateur.email,
        idUttilisateur ])

        return result;  
}
//UPDATE PASSWORD USER
const updatePassWord = async ( connection, idUtilisateur, nouveauMotDePasse ) => {
    const motDePasseHash = await bcrypt.hash( nouveauMotDePasse, 10 );

    const [result] = await connection.query( `UPDATE utilisateur
         SET motDePasse = ? WHERE idUtilisateur = ?`, [motDePasseHash, idUtilisateur] );

    return result.affectedRows;
};
const findMotDePasseByID = async (idUtilisateur) => {
    const [result] = await db.query(
        `SELECT motDePasse
         FROM utilisateur
         WHERE idUtilisateur = ?`,
        [idUtilisateur]
    );

    return result[0];
};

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
                updateUtilisateur, deleteUser, 
                
                updatePassWord, findMotDePasseByID}