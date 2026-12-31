
const db = require("../config/connection");

//Ajouter une demande de modification
const ajouterModification = async (donnees) => {
    const [result] = await db.query(
        `INSERT INTO miseAJourFormations
        (idEtablissement, formationProposee, nouveauJustificatif)
        VALUES (?, ?, ?)`,
        [
            donnees.idEtablissement,
            donnees.formationProposee,
            donnees.nouveauJustificatif
        ]
    );

    return result;
};

//Récupérer les demandes d'un établissement
const getModificationEtablis = async (idEtablissement) => {
    const [rows] = await db.query(
        `SELECT * FROM miseAJourFormations
         WHERE idEtablissement = ?
         ORDER BY dateDemande DESC`,
        [idEtablissement]
    );

    return rows;
};

//Récupérer toutes les demandes (administrateur)
const getAllModification = async () => {
    const [rows] = await db.query(
        `SELECT m.*, e.nom
         FROM miseAJourFormations m
         INNER JOIN etablissement e
         ON m.idEtablissement = e.idEtablissement
         ORDER BY m.dateDemande DESC`
    );

    return rows;
};

//Récupérer une demande par son identifiant
const getModificationById = async (idMiseAJour) => {
    const [rows] = await db.query(
        `SELECT * FROM miseAJourFormations
         WHERE idMiseAJour = ?`,
        [idMiseAJour]
    );

    return rows[0];
};

//Vérifier si une demande est déjà en attente
const getModificationEnAttente = async (idEtablissement) => {
    const [rows] = await db.query(
        `SELECT * FROM miseAJourFormations
         WHERE idEtablissement = ?
         AND statut = 'en_attente'
         LIMIT 1`,
        [idEtablissement]
    );

    return rows[0];
};

//Modifier une demande en attente
const mettreAJourModification = async (
    idMiseAJour,
    idEtablissement,
    donnees
) => {
    const [result] = await db.query(
        `UPDATE miseAJourFormations
         SET formationProposee = ?,
             nouveauJustificatif = COALESCE(?, nouveauJustificatif)
         WHERE idMiseAJour = ?
         AND idEtablissement = ?
         AND statut = 'en_attente'`,
        [
            donnees.formationProposee,
            donnees.nouveauJustificatif,
            idMiseAJour,
            idEtablissement
        ]
    );

    return result;
};

//Mettre à jour le statut d'une demande
const mettreAJourStatut = async (
    idMiseAJour,
    statut,
    motifDecision
) => {
    const [result] = await db.query(
        `UPDATE miseAJourFormations
         SET statut = ?,
             motifDecision = ?,
             dateDecision = NOW()
         WHERE idMiseAJour = ?
         AND statut = 'en_attente'`,
        [statut, motifDecision, idMiseAJour]
    );

    return result;
};

//Valider une demande et actualiser l'établissement
const validerModification = async (idMiseAJour) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Récupérer et verrouiller la demande
        const [demandes] = await connection.query(
            `SELECT * FROM miseAJourFormations
             WHERE idMiseAJour = ?
             AND statut = 'en_attente'
             FOR UPDATE`,
            [idMiseAJour]
        );

        if (demandes.length === 0) {
            throw new Error("Demande introuvable ou déjà traitée");
        }

        const demande = demandes[0];

        // Actualiser les informations publiées
        const [updateE] = await connection.query(
            `UPDATE etablissement
             SET formation = ?,
                 justificatifAccreditation = ?
             WHERE idEtablissement = ?`,
            [
                demande.formationProposee,
                demande.nouveauJustificatif,
                demande.idEtablissement
            ]
        );

        if (updateE.affectedRows === 0) {
            throw new Error("Établissement introuvable");
        }

        // Marquer la demande comme validée
        await connection.query(
            `UPDATE miseAJourFormations
             SET statut = 'valide',
                 motifDecision = NULL,
                 dateDecision = NOW()
             WHERE idMiseAJour = ?`,
            [idMiseAJour]
        );

        await connection.commit();

        return true;

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
};


module.exports = {
    ajouterModification,
    getModificationEtablis,
    getAllModification,
    getModificationById,
    getModificationEnAttente,
    mettreAJourModification,
    mettreAJourStatut,
    validerModification
};
