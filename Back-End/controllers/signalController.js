const express = require('express')
const notification = require('../models/notification');
const signal = require('../models/signalModel')

//Creation 
const createSignal = async (req, res) =>{
    try {
        const {description, email} = req.body
        const newSignal = await signal.createSignal({description, email})
        // Création automatique de la notification
        await notification.createNotification({
            typeNotification: "signalement",
            idElement: newSignal.insertId,
            message: "Nouveau signalement à examiner"
        });
        
        res.status(200).json({message : "Signalement enregistré", signal : newSignal})
    } catch (error) {
        res.status(200).json({message : "Signalement non enregistré", error})
        console.log(error);
        
    }
}

// Affichage de tout les signals
const getAllSignal = async (req, res) =>{
    try {
        const signals = await signal.getAllSignal()
        res.status(200).json({message : "Tous les signals", signals: signals})
    } catch (error) {
        res.status(500).json({message : "erreur lors de l'affichage des signals", error})
        console.log(error);
        
    }
}

const findSignalById = async (req, res) => {
    try {
        const { idSignalement } = req.params;

        const result = await signal.findSignalById(idSignalement);

        if (!result) {
            return res.status(404).json({
                message: "Signalement introuvable."
            });
        }

        res.status(200).json({
            message: "Signalement trouvé avec succès.",
            signalement: result
        });

    } catch (error) {
        console.error("Erreur recherche signalement :", error);

        res.status(500).json({
            message: "Erreur lors de la recherche du signalement."
        });
    }
};

const marquerSignalTraite = async (req, res) => {
    try {
        const { idSignalement } = req.params;

        const result = await signal.marquerSignalTraite(idSignalement);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Signalement introuvable."
            });
        }

        await notification.supprimerNotificationSignal(idSignalement);

        return res.status(200).json({
            message: "Signalement marqué comme traité."
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Erreur lors du traitement du signalement."
        });
    }
};

//supprimer les signals
const deleteSignal = async (req, res) =>{
    try {
        const {idSignalement} = req.params
        const deleteS = await signal.deleteSignal(idSignalement)

        res.status(200).json({message : "Signal supprime", deleteS})
    } catch (error) {
        res.status(500).json({message : "Signal non supprime", error})
        console.log(error);
        
    }
}


module.exports = {createSignal, getAllSignal, findSignalById, marquerSignalTraite, deleteSignal}