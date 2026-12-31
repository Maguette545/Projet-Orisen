const router= require('express').Router();

const userController = require('../controllers/userController');
const metierController = require("../controllers/metierController");
const secteurController = require("../controllers/secteurController")
const favoriController = require("../controllers/favoriController")
const signalController = require("../controllers/signalController")
const etablisController = require("../controllers/etablissementController")
const formationController = require('../controllers/formationController')
const annonceController = require("../controllers/annonceController")
const authentification = require("../controllers/Authen")
const admin =require('../config/IDadmin')
const {verifieUserID, isAdmin, verifyComptPropriete, isEtablis, 
        verifyComptProprieteE, verifyProprieteAnnonce} = require("../middleware/autorisation")

const notificationController = require('../controllers/notificationController');
const passwordController = require("../controllers/reinitialisationController")
const upload = require("../middleware/upload")
const uploadEtablis = require("../middleware/multerEtablis");



// Connexion
router.post('/connexion/admin', admin.loginAdmin)
router.post('/connexion/utilisateur', authentification.login);
router.post('/connexion/etablissement', authentification.loginE);


// Demander un lien de réinitialisation
router.post("/passWord-oublie", passwordController.motDePasseOublie);

// Changer le mot de passe (utilisateur connecté)
router.post("/password-changer",verifieUserID, passwordController.changerMotDePasse);
router.patch("/updateEtablis-changer", isEtablis, etablisController.changerMotDePasse);

// Réinitialiser le mot de passe avec le jeton
router.post("/passWord-reinitialiser", passwordController.reinitialiserMotDePasse);


// Users
router.post('/newUser', userController.createUser)
router.get('/Users', isAdmin, userController.getAllUtilisateur)
router.get('/user-id/:UserId', isAdmin, userController.findUtilisateurByID)
router.get('/user-email/:UserEmail', isAdmin, userController.findutilisateurByEmail)
router.patch('/update-user/:UserId', verifieUserID, verifyComptPropriete, userController.updateUtilisateur)
router.delete('/delete-user/:UserId', isAdmin, userController.deleteUser)
router.delete('/delete-user', verifieUserID, verifyComptPropriete, userController.deleteUser )

// Metiers
router.post('/newMetier', isAdmin, metierController.createMetier)
router.get('/metiers/:mot', metierController.rechercherMetiers)
router.get('/Metiers', metierController.getAllMetier)
router.get('/metier-id/:metierId', metierController.findMetierById)
router.patch('/update-metier/:metierId', isAdmin, metierController.updateMetier)
router.delete('/delete-metier/:metierId', isAdmin, metierController.deleleMetier)

// Secteurs
router.post('/newSecteur', isAdmin, secteurController.createSecteur)
router.get('/Secteurs', secteurController.getAllSecteur)
router.get('/secteur-id/:secteurId', secteurController.findSecteurByID)
router.get('/secteurRecherche/:nom', secteurController.rechercherSecteur)
router.patch('/update-secteur/:secteurId', isAdmin, secteurController.updateSecteur)
router.delete('/delete-secteur/:secteurId', isAdmin, secteurController.deleteSecteur)

// Favoris
router.post('/newFavori', verifieUserID, favoriController.createFavori)
router.get('/Favoris', verifieUserID, favoriController.getAllFavori)
router.get('/Favori-user/:idUtilisateur', verifieUserID, favoriController.getFavoriByUser)
router.delete('/delete-favori/:idFavori',verifieUserID, favoriController.deleteFavori )

// Signals
router.post('/newSignal', signalController.createSignal)
router.get('/Signals', isAdmin, signalController.getAllSignal)
router.get('/signal-id/:idSignalement', verifieUserID, isAdmin, signalController.findSignalById);
router.patch('/signalements/:idSignalement/traiter', verifieUserID, isAdmin, signalController.marquerSignalTraite);
router.delete('/delete-signal/:idSignalement', isAdmin, signalController.deleteSignal )

//Etablissement
router.post('/newEtablis',  uploadEtablis.fields([
        { name: 'logo', maxCount: 1 },
        { name: 'justificatifs', maxCount: 1 }
    ]), etablisController.createEtablis)
router.patch('/etablissements/:etablisId/traiter', verifieUserID, isAdmin, etablisController.marquerEtablisTraite);
router.get("/etablisI/:etablisId/justificatif",isAdmin, etablisController.consulterJustificatif);
router.get('/etablis', isAdmin, etablisController.getAllEtablis)
router.get('/etablisI/:etablisId', etablisController.findEtablisById)
router.get('/etablissements/:nom', isAdmin, etablisController.findEtablisByNom)
router.get('/etablisE/:etablisEmail', isEtablis, verifyComptProprieteE, etablisController.findEtablisByEmail)
router.patch('/update-etablis/:etablisId', isEtablis, verifyComptProprieteE,
             upload.single("logo"), etablisController.updateEtablis)
router.patch('/etablisI/:etablisId/statut', isAdmin, etablisController.updateEtablisStatut)
router.delete('/delete-etablis/:etablisId', isEtablis, verifyComptProprieteE, etablisController.deleteEtablis )

// MISE A JOUR DES FORMATIONS
// Soumettre une demande de modification
router.post("/formations/modification", isEtablis, uploadEtablis.single("justificatifs"),
    formationController.ajouterModification
);
// Consulter ses demandes
router.get("/formations/modifications", isEtablis, formationController.getModificationEtablis);
// Modifier une demande encore en attente
router.put("/formations/modification/:idMiseAJour", isEtablis, uploadEtablis.single("justificatifs"),
    formationController.mettreAJourModification);
// Consulter toutes les demandes
router.get("/admin/formations/modifications", isAdmin, formationController.getAllModification);
// Valider une demande
router.patch("/admin/formations/modification/:idMiseAJour/valider", isAdmin, formationController.validerModification);
// Refuser une demande
router.patch("/admin/formations/modification/:idMiseAJour/refuser", isAdmin, formationController.refuserModification);

//Annonce
router.get("/annonces-actives", annonceController.getAnnoncesActives);
router.get('/annonces', annonceController.getAllAnnonce)
router.get("/annonces/etablissement", isEtablis, annonceController.getAllAnnonceEtablis);
//creation
router.post('/newAnnonce', isAdmin, upload.single("imageAnnonce"), annonceController.createAnnonce)
router.post('/newAnnoncee', isEtablis, upload.single("imageAnnonce"), annonceController.createAnnonce)
//recherche
router.get('/AnnonceI/:annonceId', annonceController.findAnnonceById);
router.get("/rechercher-annonces-admin", isAdmin, annonceController.rechercherAnnoncesAdmin);
router.get("/rechercher-annonces-etablis", isEtablis, annonceController.rechercherAnnoncesEtablis);

//Update
router.patch('/annonces/:idAnnonce/traiter', verifieUserID, isAdmin, annonceController.marquerAnnonceTraitee);
router.patch('/update-Annonce/:annonceId', isAdmin, upload.single("imageAnnonce"), annonceController.updateAnnonce)
router.patch('/update-annonce-etablis/:annonceId', isEtablis, verifyProprieteAnnonce, upload.single("imageAnnonce"), annonceController.updateAnnonce)
//Suppresion
router.delete('/delete-Annonce/:annonceId', isAdmin, annonceController.deleteAnnonce)
router.delete('/delete-annonce-etablis/:annonceId', isEtablis, verifyProprieteAnnonce, annonceController.deleteAnnonce)

//Route pour les notificaations
router.get('/notifications', verifieUserID, isAdmin, notificationController.getAllNotifications );

router.get('/notifications/compter', verifieUserID, isAdmin, notificationController.compterNotifications);

router.patch('/notifications/:idNotification/traiter', verifieUserID, isAdmin, notificationController.traiterNotification );




module.exports = router;