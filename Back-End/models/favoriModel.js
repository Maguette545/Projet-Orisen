const express = require('express')

const db = require('../config/connection')


const createFavori = async (favori) =>{
    const [result] = await db.query(`INSERT INTO favori(idUtilisateur, idSecteur, idMetier, idEtablissement) 
        VALUES(?, ?, ?, ?)`,
        [
            favori.idUtilisateur,
            favori.idSecteur ?? null,
            favori.idMetier ?? null,
            favori.idEtablissement ?? null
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

const getAllFavori = async (idUtilisateur) =>{
    const [result] = await db.query(
        `SELECT
            f.idFavori,
            f.idSecteur,
            f.idMetier,
            f.idEtablissement,

            s.nom AS nomSecteur,

            m.nom AS nomMetier,

            sm.nom AS nomSecteurMetier,

            e.nom AS nomEtablissement

        FROM favori f

        LEFT JOIN secteur s
            ON f.idSecteur = s.idSecteur

        LEFT JOIN metier m
            ON f.idMetier = m.idMetier

        LEFT JOIN secteur sm
            ON m.idSecteur = sm.idSecteur

        LEFT JOIN etablissement e
            ON f.idEtablissement = e.idEtablissement

        WHERE f.idUtilisateur = ?`,
        [idUtilisateur]
    );

    return result;
};

const deleteFavori = async (idFavori) =>{
    const [result] = await db.query(`DELETE FROM favori WHERE idFavori = ?`, [idFavori]);
    return result
}


module.exports = {createFavori, getAllFavori, getFavoriByUser, deleteFavori}
