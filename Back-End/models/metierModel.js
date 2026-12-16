const express = require('express');

const db = require('../config/connection')

const createMetier = async (metier) =>{
    const [result] = await db.query(`INSERT INTO metier(nom, description, formation, competence, mission, 
        debouche, idSecteur)  VALUES(?, ?, ?, ?, ?, ?, ?)`,
    [   metier.nom,
        metier.description,
        metier.formation,
        metier.competence,
        metier.mission,
        metier.debouche,
        metier.idSecteur])
    return result
}

const rechercherMetiers = async (mot) =>{
    const recherche = `${mot.toLowerCase()}%`

    const [result] = await db.query(
        `SELECT idMetier, nom, description
         FROM metier
         WHERE LOWER(nom) LIKE ? OR LOWER(description) LIKE ?
            ORDER BY nom ASC`,
        [recherche, recherche]
    );

    return result
}


const findMetierById = async (idMetier) =>{
    const [result] = await db.query(`SELECT idMetier, nom, description, formation,
                 competence, mission, debouche FROM metier WHERE idMetier = ?`, [idMetier]);
    return result[0]
}

const getAllMetier = async () =>{
    const [result] = await db.query(`SELECT * FROM metier`);
    return result
}

const updateMetier = async (idMetier, metier) =>{
    const [result] = await db.query(`UPDATE metier
                SET nom = ?, description = ?, formation = ?, competence = ?,
                    mission = ?, debouche = ?, idSecteur = ? WHERE idMetier = ?`,
     [ metier.nom,
        metier.description,
        metier.formation,
        metier.competence,
        metier.mission,
        metier.debouche,
        metier.idSecteur,
        idMetier
    ])
   return result          
}

const deleteMetier = async (idMetier) =>{
    const [result] = await db.query(`DELETE FROM metier WHERE idMetier = ?`, [idMetier])
    return result
}


module.exports = {
    createMetier, 
    findMetierById, 
    getAllMetier, 
    updateMetier, 
    deleteMetier,
    rechercherMetiers
}