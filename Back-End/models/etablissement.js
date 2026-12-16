const express = require('express')

const db = require('../config/connection')

const createEtablis = async (etablissement) =>{
    const [result] = await db.query(`INSERT INTO etablissement(nom, description, adresse, email, motDePasse, telephone, region, siteWeb) 
                    VALUES(?, ?, ?, ?, ?, ?, ?, ?)`,
    [   etablissement.nom,
        etablissement.description,
        etablissement.adresse, 
        etablissement.email, 
        etablissement.motDePasse, 
        etablissement.telephone, 
        etablissement.region,  
        etablissement.siteWeb
    ])
    return result
}

const findEtablisByEmail = async (email) =>{
    const [result] = await db.query(`SELECT idEtablissement, nom, adresse, email,motDePasse, telephone, region, statut, siteWeb
                FROM etablissement WHERE email = ?`, [email])
   return result[0]
}

const findEtablisById = async (idEtablissement) =>{
    const [result] = await db.query( `SELECT idEtablissement, nom, adresse, email, telephone, region, statut, siteWeb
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
                adresse = ?, email = ?, 
                telephone = ?, region = ?, 
                 siteWeb = ?
                WHERE idEtablissement = ?`,
    [   etablissement.nom, etablissement.description, etablissement.adresse,
        etablissement.email, etablissement.telephone,
        etablissement.region,
        etablissement.siteWeb, idEtablissement
    ])
    return result
}

const updateEtablisStatut = async (idEtablissement, etablissement) =>{
    const[result] = await db.query(`UPDATE etablissement
                SET statut = ? WHERE idEtablissement = ?`,
            [etablissement.statut, idEtablissement])
    return result
}

const deleteEtablis = async (idEtablissement) =>{
    const [result] = await db.query(`DELETE FROM etablissement WHERE idEtablissement = ?`, [idEtablissement] )
    console.log("Résultat ", result);
    
    return result
}


module.exports = {createEtablis,
                  findEtablisByEmail,
                  findEtablisById,
                  getAllEtablis,
                  updateEtablis,
                  updateEtablisStatut,
                  deleteEtablis  
                 }