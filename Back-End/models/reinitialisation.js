const express = require("express")
const db = require("../config/connection")



const creerDemandeReinitialisation = async (
    idUtilisateur,
    tokenHash,
    dateExpiration
) => {
    const [result] = await db.query(
        `INSERT INTO reinitialisation
         (idUtilisateur, tokenHash, dateExpiration)
         VALUES (?, ?, ?)`,
        [idUtilisateur, tokenHash, dateExpiration]
    );

    return result.insertId;
};



const trouverDemandeParTokenHash = async (tokenHash) => {
    const [result] = await db.query(
        `SELECT *
         FROM reinitialisation
         WHERE tokenHash = ?
           AND utilise = FALSE
           AND dateExpiration > NOW()
         LIMIT 1`,
        [tokenHash]
    );

    return result[0];
};



const marquerTokenCommeUtilise = async (id) => {
    const [result] = await db.query(
        `UPDATE reinitialisation
         SET utilise = TRUE
         WHERE id = ? AND utilise = FALSE`,
        [id]
    );

    return result.affectedRows;
};


module.exports = {
    creerDemandeReinitialisation,
    trouverDemandeParTokenHash,
    marquerTokenCommeUtilise
}
