const express = require('express')
const bcrypt = require('bcrypt')
const db = require('../config/connection')

const createEtablis = async (etablissement) =>{
    const [result] = await db.query(`INSERT INTO etablissement(nom, description, adresse, email, 
        motDePasse, telephone, region, siteWeb, logo, formation, justificatifs) 
                    VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [   etablissement.nom,
        etablissement.description,
        etablissement.adresse, 
        etablissement.email, 
        etablissement.motDePasse, 
        etablissement.telephone, 
        etablissement.region,  
        etablissement.siteWeb,
        etablissement.logo,
        etablissement.formation, 
        etablissement.justificatifs
    ])
    return result
}

// RECHERCHER UN ETABLISSEMENT PAR NOM
const findEtablisByNom = async (nom) => {
    const [result] = await db.query(
        `SELECT * FROM etablissement WHERE nom LIKE ?`,
        [`%${nom}%`]
    );

    return result;
};

const findEtablisByEmail = async (email) => {
    const [result] = await db.query(`
        SELECT  idEtablissement, nom, email, motDePasse, role, statut
        FROM etablissement
        WHERE email = ?
    `, [email])

    return result[0]
}

const findEtablisById = async (idEtablissement) =>{
    const [result] = await db.query( `SELECT idEtablissement, nom, adresse, email, telephone, region, 
        statut, siteWeb, logo, formation, description, justificatifs
                FROM etablissement WHERE idEtablissement = ?`, [idEtablissement])
            return result[0]
}

const getAllEtablis = async () =>{
    const [result] = await db.query(`SELECT * FROM etablissement`);
    return result
}

const updateEtablis = async (idEtablissement, etablissement) =>{
    const [result] = await db.query(`UPDATE etablissement
                SET nom = ?, description = ?,
                adresse = ?, email = ?, logo = ?, 
                telephone = ?, region = ?, 
                formation = ?, siteWeb = ?
                WHERE idEtablissement = ?`,
    [   etablissement.nom, etablissement.description, etablissement.adresse,
        etablissement.email, etablissement.logo, etablissement.telephone, 
        etablissement.region, etablissement.formation,
        etablissement.siteWeb, idEtablissement
    ])
    return result
}

const updateEtablisStatut = async (idEtablissement, etablissement) =>{
     console.log("Statut envoyé à MariaDB :", etablissement.statut);
    console.log("ID envoyé à MariaDB :", idEtablissement);

    const[result] = await db.query(`UPDATE etablissement
                SET statut = ?,  motifDecision = ?,
                dateDecision = NOW()
                WHERE idEtablissement = ?`,
            [etablissement.statut, etablissement.motifDecision || null, idEtablissement])
    return result
}

const marquerEtablisTraite = async (idEtablissement) => {
    const [result] = await db.query(
        `UPDATE etablissement
         SET estLu = 1
         WHERE idEtablissement = ?`,
        [idEtablissement]
    );

    return result;
};

const deleteEtablis = async (idEtablissement) =>{
    const [result] = await db.query(`DELETE FROM etablissement WHERE idEtablissement = ?`, [idEtablissement] )
    console.log("Résultat ", result);
    
    return result
}

const findMotDePasseByID = async (idEtablissement) => {

    const [result] = await db.query(
        `SELECT motDePasse
         FROM etablissement
         WHERE idEtablissement = ?`,
        [idEtablissement]
    );

    return result[0];
};
const updatePassWord = async (connection, idEtablissement, nouveauMotDePasse) => {
    const motDePasseHash = await bcrypt.hash(nouveauMotDePasse, 10);

    const [resultat] = await connection.query(
        `UPDATE etablissement 
         SET motDePasse = ? 
         WHERE idEtablissement = ?`,
        [motDePasseHash, idEtablissement]
    );

    return resultat.affectedRows;
};

module.exports = {createEtablis,
                  findEtablisByNom,
                  findEtablisByEmail,
                  findEtablisById,
                  getAllEtablis,
                  updateEtablis,
                  updateEtablisStatut,
                  marquerEtablisTraite,
                  deleteEtablis ,
                  findMotDePasseByID,
                  updatePassWord 
                 }