const notification = require('../models/notification');

// 1. Récupérer toutes les notifications
const getAllNotifications = async (req, res) => {
    try {
        const allNotifications = await notification.getAllNotifications();

        res.status(200).json({
            message: "Notifications récupérées",
            allNotifications
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des notifications",
            error: error.message
        });
    }
};


// 2. Compter les notifications à traiter
const compterNotifications = async (req, res) => {
    try {
        const total = await notification.compterNotifications();

        res.status(200).json({
            message: "Nombre de notifications à traiter",
            total
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors du comptage",
            error: error.message
        });
    }
};


// 3. Traiter une notification
const traiterNotification = async (req, res) => {
    try {
        const { idNotification } = req.params;

        const result = await notification.traiterNotification(idNotification);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Notification introuvable ou déjà traitée"
            });
        }

        res.status(200).json({
            message: "Notification traitée avec succès"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors du traitement",
            error: error.message
        });
    }
};


// 4. Exporter les fonctions
module.exports = {
    getAllNotifications,
    compterNotifications,
    traiterNotification
};