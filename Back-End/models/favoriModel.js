const express = require('express')

const db = require('../config/connection')


const createFavori = async (favori) =>{
    const [result] = await db.query(`INSERT INTO favori(idUtilisateur, idSecteur, idMetier, idEtablissement) 
        VALUES(?, ?, ?, ?)`,
    [   favori.idUtilisateur,
        favori.idSecteur,
        favori.idMetier,
        favori.idEtablissement
    ])
    return result
}

const getFavoriByUser = async (idUtilisateur) =>{
    const [result] = await db.query(`SELECT * FROM favori WHERE idUtilisateur = ?`, [idUtilisateur]);
    return result      
}
/*
const findFavoriByMetier = async (idMetier) =>{
    const [result] = await db.query(`SELECT * FROM favori WHERE idMetier = ?` [idMetier]);
    return result[0]
}*/

const getAllFavori = async () =>{
    const [result] = await db.query(`SELECT * FROM favori`);
    return result
}

const deleteFavori = async (idFavori) =>{
    const [result] = await db.query(`DELETE FROM favori WHERE idFavori = ?`, [idFavori]);
    return result
}


module.exports = {createFavori, getAllFavori, getFavoriByUser, deleteFavori}
