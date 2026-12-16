const express = require('express')

const db = require('../config/connection')

const createSecteur = async (secteur) =>{
    const [result] = await db.query(`INSERT INTO secteur(nom, description) VALUES(?, ?)`,
    [   
        secteur.nom,
        secteur.description
    ])
   return result
}

const findSecteurByID = async (idSecteur) =>{
    const [result] = await db.query(`SELECT * FROM secteur WHERE idSecteur = ?`, [idSecteur])
    return result[0]
}

const findSecteurByName = async (nom) => {
    const recherche = `${nom.toLowerCase()}%`
    const [result] = await db.query( `SELECT idSecteur, nom, description 
        FROM secteur WHERE LOWER(nom) LIKE ? OR LOWER(description) LIKE ? ORDER BY nom ASC `, 
        [recherche, recherche]
    );

    return result;
};

const getAllSecteur = async () =>{
    const [result] = await db.query( `SELECT * FROM secteur`);
    return result
}

const updateSecteur = async (idSecteur, secteur) =>{
    const [result] = await db.query(`UPDATE secteur
                SET nom = ?,
                    description = ?
                    WHERE idSecteur = ?`,
     [ secteur.nom,
        secteur.description,
        idSecteur
    ])
    return result
}

const deleteSecteur = async (idSecteur) =>{
    const [result] = await db.query(`DELETE FROM secteur WHERE idSecteur = ?`, [idSecteur])
    return result
}


module.exports = {createSecteur, findSecteurByID, findSecteurByName, getAllSecteur, updateSecteur, deleteSecteur}