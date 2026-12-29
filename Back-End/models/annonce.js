const express = require('express')

const db = require('../config/connection')

const createAnnonce = async (annonce) =>{
    const [result] = await db.query(`INSERT INTO annonce(titre, dateExpire, typeAnnonce, imageAnnonce,
         contenu, idEtablissement) VALUES(?, ?, ?, ?, ?, ?)`,
    [   
        annonce.titre,annonce.dateExpire, annonce.typeAnnonce || "texte", annonce.imageAnnonce || null,
        annonce.contenu || null, annonce.idEtablissement,
    ])
    // Récupérer l'annonce qui vient d'être créée
    const [nouvelleAnnonce] = await db.query(
        `SELECT * FROM annonce WHERE idAnnonce = ?`,
        [result.insertId]
    );
   return {
    ...nouvelleAnnonce[0],
    insertId: result.insertId
  };
}


const findAnnonceById = async (idAnnonce) => {
    const [result] = await db.query(`
        SELECT
            a.idAnnonce,
            a.idEtablissement,
            a.titre,
            a.dateAjout,
            a.dateExpire,
            a.imageAnnonce,
            a.estLu,
            a.contenu,
            e.nom AS nomEtablissement
        FROM annonce AS a
        LEFT JOIN etablissement AS e
            ON a.idEtablissement = e.idEtablissement
        WHERE a.idAnnonce = ?
    `, [idAnnonce]);

    return result[0];
};

const getAllAnnonceEtablis = async (idEtablissement) => {
    const [resultat] = await db.query(
        `SELECT * FROM annonce
         WHERE idEtablissement = ?
         ORDER BY dateAjout DESC`,
        [idEtablissement]
    );

    return resultat;
};

const getAllAnnonce = async () => {
    const [result] = await db.query(`
        SELECT
            a.idAnnonce,
            a.titre,
            a.contenu,
            a.dateAjout,
            a.dateExpire,
            a.estLu,
            a.typeAnnonce,
            a.imageAnnonce,
            e.nom AS nomEtablissement
        FROM annonce AS a
        LEFT JOIN etablissement AS e
            ON a.idEtablissement = e.idEtablissement
    `);

    return result;
};

const getAnnoncesActives = async () => {
    const [result] = await db.query(`
        SELECT
            a.idAnnonce,
            a.titre,
            a.contenu,
            a.dateAjout,
            a.dateExpire,
            a.typeAnnonce,
            a.imageAnnonce,
            e.nom AS nomEtablissement
        FROM annonce AS a
        LEFT JOIN etablissement AS e
            ON a.idEtablissement = e.idEtablissement
        WHERE a.dateExpire > CURDATE()
        ORDER BY a.dateAjout DESC
    `);

    return result;
};
const rechercherAnnoncesAdmin = async (recherche) => {
    const [resultat] = await db.query(
        `SELECT * FROM annonce
         WHERE CAST(idAnnonce AS CHAR) LIKE ?
         OR titre LIKE ?
         ORDER BY dateAjout DESC`,
        [
            `%${recherche}%`,
            `%${recherche}%`
        ]
    );

    return resultat;
};
const rechercherAnnoncesEtablis = async (recherche, idEtablissement) => {
    const [resultat] = await db.query(
    `SELECT * FROM annonce
     WHERE idEtablissement = ?
     AND titre LIKE ?
     ORDER BY dateAjout DESC`,
    [
        idEtablissement,
        `%${recherche}%`
    ]
);

    return resultat;
};

const updateAnnonce = async (idAnnonce, annonce) => {

    const [result] = await db.query(`
        UPDATE annonce
        SET titre = ?,
            dateExpire = ?,
            contenu = ?,
            typeAnnonce = COALESCE(?, typeAnnonce),
            imageAnnonce = COALESCE(?, imageAnnonce),
            idEtablissement = ?
        WHERE idAnnonce = ?
    `, [
        annonce.titre,
        annonce.dateExpire,
        annonce.contenu || null,
        annonce.typeAnnonce ?? null,
        annonce.imageAnnonce ?? null,
        annonce.idEtablissement ?? null,
        idAnnonce
    ]);

    console.log("Résultat update :", result);

    return result;
};

const marquerAnnonceTraitee = async (idAnnonce) => {
    const [result] = await db.query(
        `UPDATE annonce SET estLu = 1 WHERE idAnnonce = ?`,
        [idAnnonce]
    );
    return result;
};

const deleteAnnonce = async (idAnnonce) => {
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 1. Supprimer la notification liée à l'annonce
        await connection.query(
            `DELETE FROM notification
             WHERE typeNotification = 'annonce'
             AND idElement = ?`,
            [idAnnonce]
        );

        // 2. Supprimer l'annonce
        const [result] = await connection.query(
            `DELETE FROM annonce WHERE idAnnonce = ?`,
            [idAnnonce]
        );

        await connection.commit();

        return result;

    } catch (error) {
        if (connection) await connection.rollback();
        throw error;

    } finally {
        if (connection) connection.release();
    }
};


module.exports = {createAnnonce, findAnnonceById, getAllAnnonce, updateAnnonce, getAllAnnonceEtablis,
               rechercherAnnoncesAdmin, rechercherAnnoncesEtablis, getAnnoncesActives, marquerAnnonceTraitee, deleteAnnonce}

