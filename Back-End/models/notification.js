const db = require('../config/connection');

// 1. Créer une notification
const createNotification = async (notification) => {
    const [result] = await db.query(
        `INSERT INTO notification
        (typeNotification, idElement, message)
        VALUES (?, ?, ?)`,
        [
            notification.typeNotification,
            notification.idElement,
            notification.message
        ]
    );

    return result;
};

// 2. Récupérer toutes les notifications
const getAllNotifications = async () => {
    const [result] = await db.query(
        `SELECT *
         FROM notification
         ORDER BY dateCreation DESC`
    );

    return result;
};

// 3. Compter les notifications à traiter
const compterNotifications = async () => {
    const [result] = await db.query(
        `SELECT COUNT(*) AS total
         FROM notification
         WHERE statut = 'a_traiter'`
    );

    return result[0].total;
};

// 4. Marquer une notification comme traitée
const traiterNotification = async (idNotification) => {
    const [result] = await db.query(
        `UPDATE notification
         SET statut = 'traitee',
             dateTraitement = NOW()
         WHERE idNotification = ?
         AND statut = 'a_traiter'`,
        [idNotification]
    );

    return result;
};

const supprimerNotificationEtablis = async (idEtablissement) => {
    const [result] = await db.query(
        `DELETE FROM notification
         WHERE typeNotification = ?
         AND idElement = ?`,
        ["etablissement", idEtablissement]
    );

    return result;
};

const supprimerNotificationSignal = async (idSignalement) => {
    const [result] = await db.query(
        `DELETE FROM notification
         WHERE typeNotification = 'signalement'
         AND idElement = ?`,
        [idSignalement]
    );

    return result;
};

const supprimerNotificationAnnonce = async (idAnnonce) => {
    const [result] = await db.query(
        `DELETE FROM notification
         WHERE typeNotification = 'annonce'
         AND idElement = ?`,
        [idAnnonce]
    );
    return result;
};

module.exports = {
    createNotification,
    getAllNotifications,
    compterNotifications,
    traiterNotification,
    supprimerNotificationEtablis,
    supprimerNotificationSignal,
    supprimerNotificationAnnonce
};