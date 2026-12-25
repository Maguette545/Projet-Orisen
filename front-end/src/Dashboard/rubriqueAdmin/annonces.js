import "../../styles/rubriqueAdmin.css"
import { useEffect, useState } from "react";
import axios from "axios";

function Annonce() {
    const [annonces, setAnnonces] = useState([]);
    const [chargement, setChargement] = useState(false);
    const [erreur, setErreur] = useState("");
    const [idRecherche, setIdRecherche] = useState("");
    const [rubriqueActive, setRubriqueActive] = useState("annonces");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
    const [annonceRecherche, setAnnonceRecherche] = useState(null);
    const [afficherFormulaire, setAfficherFormulaire] = useState(false);
    const [idSupprimer, setIdSupprimer] = useState("");
    const [idUpdate, setIdUpdate] = useState("");
    const [titre, setTitre] = useState("");
    const [contenu, setContenu] = useState("");
    const [imageAnnonce, setImageAnnonce] = useState(null)
    const [apercuImage, setApercuImage] = useState("")
    const [dateExpire, setDateExpire] = useState("");

    const [annonceSelectionnee, setAnnonceSelectionnee] = useState(null);
    const [chargementDetail, setChargementDetail] = useState(false);

    // CREATION D'UNE ANNONCE
    const creerAnnonce = async (e) => {
        e.preventDefault();
        setErreur("");
        setChargement(true);
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setErreur("Session expirée. Veuillez vous reconnecter.");
                return;
            }
            // Créer un objet FormData
            const formData = new FormData();

            // Ajouter les informations de l'annonce
            formData.append("titre", titre);
            formData.append("contenu", contenu);
            formData.append("dateExpire", dateExpire);

            console.log("Image sélectionnée :", imageAnnonce);
console.log("Type :", typeof imageAnnonce);
            // Ajouter l'image uniquement si elle existe
            if (imageAnnonce) {
                formData.append("imageAnnonce", imageAnnonce);
            }

            const response = await axios.post(
                "http://localhost:8080/api/newAnnonce",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setAnnonces((anciennesAnnonces) => [
                response.data.annonce,
                ...(anciennesAnnonces || [])
            ]);

            console.log("Message reçu :", response.data);

            setTitre("");
            setContenu("");
            setDateExpire("");
            setImageAnnonce(null);
            setAfficherFormulaire(false);

        } catch (error) {
            console.error(error);
            setErreur("Impossible de créer une annonce.");
        } finally {
            setChargement(false);
        }
    };

    // RECUPERER TOUTES LES ANNONCES
    useEffect(() => {
        const recupereAnnonce = async () => {
            setChargement(true);

            try {
                setErreur("");

                const token = localStorage.getItem("token");

                const response = await axios.get(
                    "http://localhost:8080/api/annonces",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                setAnnonces(response.data.allAnnonce);
            } catch (error) {
                console.error(error);
                setErreur("Impossible de récupérer toutes les annonces.");
            } finally {
                setChargement(false);
            }
        };

        recupereAnnonce();
    }, []);

    // RECHERCHER UNE ANNONCE PAR ID
    const rechercherAnnonceParID = async (e) => {
        e.preventDefault();

        if (!idRecherche.trim()) {
            setErreur("Saisis un ID pour lancer la recherche.");
            setAnnonceRecherche(null);
            setRechercheEffectuee(true);
            return;
        }

        try {
            setErreur("");

            const token = localStorage.getItem("token");
            const response = await axios.get(`http://localhost:8080/api/AnnonceI/${idRecherche}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setAnnonceRecherche(response.data.annonce);
            setRechercheEffectuee(true);

            console.log("Annonce récupérée :", response.data.annonce);

        } catch (error) {
            console.log(error.response?.data || error.message);
            setAnnonceRecherche(null);
            setRechercheEffectuee(true);
            setErreur("Erreur lors de la recherche.");
        }
    };

    // SUPPRIMER UNE ANNONCE
    const supprimerAnnonce = async (idSupprimer) => {
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setErreur("Session expirée. Veuillez vous reconnecter.");
                return;
            }

            const response = await axios.delete(
                `http://localhost:8080/api/delete-Annonce/${idSupprimer}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log(response.data);

            setAnnonces((anciennesAnnonces) =>
                anciennesAnnonces.filter(
                    (annonce) =>
                        annonce.idAnnonce !== Number(idSupprimer)
                )
            );

            setIdSupprimer("");
            setErreur("");

            // Si l'annonce supprimée était celle recherchée
            if (
                annonceRecherche &&
                Number(annonceRecherche.idAnnonce) === Number(idSupprimer)
            ) {
                setAnnonceRecherche(null);
            }

        } catch (error) {
            console.error("Erreur Axios :", error.response?.data || error);

            setErreur(
                error.response?.data?.message ||
                "Impossible de supprimer cette annonce."
            );
        }
    };

    // MODIFIER UNE ANNONCE
    
const updateAnnonce = async (idUpdate) => {
    setChargement(true);
    setErreur("");

    try {
        const token = localStorage.getItem("token");

        if (!token) {
            setErreur("Session expirée. Veuillez vous reconnecter.");
            return;
        }

        // Vérifier les champs
        if (!titre.trim() || !contenu.trim() || !dateExpire) {
            setErreur("Tous les champs sont obligatoires.");
            return;
        }

        // Préparer les données avec FormData
        const formData = new FormData();

        formData.append("titre", titre.trim());
        formData.append("contenu", contenu.trim());
        formData.append("dateExpire", dateExpire);

        // Ajouter une nouvelle image uniquement si elle est sélectionnée
        if (imageAnnonce) {
            formData.append("imageAnnonce", imageAnnonce);
        }

        // Envoyer les modifications au backend
        const response = await axios.patch(
            `http://localhost:8080/api/update-Annonce/${idUpdate}`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        console.log("Réponse du serveur :", response.data);

        // Actualiser l'annonce dans le tableau
        setAnnonces((anciennesAnnonces) =>
            anciennesAnnonces.map((ancienneAnnonce) =>
                Number(ancienneAnnonce.idAnnonce) === Number(idUpdate)
                    ? { ...ancienneAnnonce, ...response.data.annonce }
                    : ancienneAnnonce
            )
        );
        // Actualiser également le résultat de recherche
        setAnnonceRecherche((ancienneAnnonce) =>
            ancienneAnnonce &&
            Number(ancienneAnnonce.idAnnonce) === Number(idUpdate)
                ? { ...ancienneAnnonce, ...response.data.annonce }
                : ancienneAnnonce
        );

        // Réinitialiser les champs
        setTitre("");
        setContenu("");
        setDateExpire("");
        setImageAnnonce(null);
        setApercuImage("");
        setIdUpdate("");
        setErreur("");
        setAfficherFormulaire(false);

    } catch (error) {
        console.error( "Erreur Axios :", error.response?.data || error );
        setErreur(
            error.response?.data?.message ||
            "Impossible de mettre à jour cette annonce."
        );

    } finally {
        setChargement(false);
    }
};

    // OUVRIR LE FORMULAIRE DE MODIFICATION
    const ouvrirModification = (annonce) => {
        setIdUpdate(annonce.idAnnonce);
        setTitre(annonce.titre);
        setContenu(annonce.contenu);
        setDateExpire(annonce.dateExpire?.split("T")[0] || "");

        setAfficherFormulaire(true);
        setErreur("");
    };

    // OUVRIR LE FORMULAIRE DE CREATION
    const ouvrirCreation = () => {
        setIdUpdate("");
        setTitre("");
        setContenu("");
        setDateExpire("");
        setErreur("");
        setAfficherFormulaire(true);
    };

    // ANNULER LE FORMULAIRE
    const fermerFormulaire = () => {
        setAfficherFormulaire(false);
        setIdUpdate("");
        setTitre("");
        setContenu("");
        setDateExpire("");
        setErreur("");
    };
    // SUPPRESSION DES ANNONCES QUI NE SONT PLUS VALIDE
    const dateAujourdhui = new Date();
    const aujourdHui = [
        dateAujourdhui.getFullYear(),
        String(dateAujourdhui.getMonth() + 1).padStart(2, "0"),
        String(dateAujourdhui.getDate()).padStart(2, "0")
    ].join("-");

    const annonceEstExpiree = (dateExpire) => {
        const date = String(dateExpire).split("T")[0];
        return date <= aujourdHui;
    };
    //POUR CONSULTER LES DETAILS DES ANNONCES
     const consulterAnnonce = async (idAnnonce) =>{
        setChargementDetail(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/AnnonceI/${idAnnonce}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           setAnnonceSelectionnee(response.data.annonce)
           
        } catch (error) {
            setErreur("Impossible de consulter les demandes")
        
        }
        setChargementDetail(false)
    }
    const marquerCommeTraitee = async (idAnnonce) => {
    try {
        const token = localStorage.getItem("token");

        await axios.patch(
            `http://localhost:8080/api/annonces/${idAnnonce}/traiter`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setAnnonces(prev =>
            prev.map(annonces =>
                annonces.idAnnonce === idAnnonce
                    ? { ...annonces, estLu: 1 }
                    : annonces
            )
        );

    } catch (error) {
        console.error("Erreur lors du traitement :", error);
    }
};

    // ANNONCES A AFFICHER
    const annoncesAffichees = rechercheEffectuee
        ? (annonceRecherche ? [annonceRecherche] : [])
        : annonces;

    return (
        <section className="gestion-section">
            {/* RECHERCHE PAR ID */}
            <div className="recherche-container">
                <form className="form-recherche" onSubmit={rechercherAnnonceParID}>
                <input
                    type="number"
                    min="1"
                    placeholder="Rechercher par ID"
                    value={idRecherche}
                    onChange={(e) => setIdRecherche(e.target.value)}
                />
                <button className="btn-rechercher" type="submit">
                    Rechercher
                </button>
                <button
                    type="button"
                    className="btn-réinitialiser"
                    onClick={() => {
                        setIdRecherche("");
                        setAnnonceRecherche(null);
                        setErreur("");
                        setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>

            </form>
            </div>
            
            {/* BOUTON CREER UNE ANNONCE */}
            <button
                type="button"
                className="btn-creer"
                onClick={() => {
                    if (afficherFormulaire) {
                        fermerFormulaire();
                    } else {
                        ouvrirCreation();
                    }
                }}
            >
                {afficherFormulaire ? "Fermer le formulaire" : "Créer une annonce"}
            </button>
            {erreur && (
                <p className="message-erreur">{erreur}</p>
            )}
            {/* FORMULAIRE UNIQUE : CREATION ET MODIFICATION */}
            {afficherFormulaire && (
                <form className="form-gestion"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (idUpdate) {
                            updateAnnonce(idUpdate);
                        } else {
                            creerAnnonce(e);
                        }
                    }}
                >
                    <h2>
                        {idUpdate ? "Modifier une annonce" : "Créer une annonce"}
                    </h2>
                    <label className="champ-formulaire" >
                        Titre
                        <input
                            type="text"
                            value={titre}
                            onChange={(e) => setTitre(e.target.value)}
                            required
                        />
                    </label>
                    <label className="champ-formulaire">
                        Contenu
                        <textarea
                            value={contenu}
                            onChange={(e) => setContenu(e.target.value)}
                        />
                    </label>
                    <label>Image de l'annonce</label>

                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                            const fichier = e.target.files[0];

                            if (fichier) {
                            setImageAnnonce(fichier);
                            setApercuImage((ancienneImage) => {
                                if (ancienneImage) {
                                    URL.revokeObjectURL(ancienneImage);
                                }

                                return URL.createObjectURL(fichier);
                            });
                        }
                        }}
                    />
                    {apercuImage && (
                        <img
                            src={apercuImage}
                            alt="Aperçu de l'annonce"
                            width="200"
                        />
                    )}
                    <label className="champ-formulaire">
                        Date d'expiration
                        <input
                            type="date"
                            value={dateExpire}
                            onChange={(e) => setDateExpire(e.target.value)}
                            required
                        />
                    </label>
                    <button className="btn-enregistrer" type="submit" disabled={chargement}>
                        {chargement ? "Enregistrement..." : idUpdate
                         ? "Enregistrer les modifications" : "Publier l'annonce"}
                    </button>
                    <button className="btn-annuler"
                        type="button"
                        onClick={fermerFormulaire}
                    >
                        Annuler
                    </button>
                </form>
            )}

            {/* TABLEAU DES ANNONCES */}
            {rubriqueActive === "annonces" && (
                <div className="table-container">
                    {chargement ? (
                        <p>Chargement des annonces...</p>
                    ) : annoncesAffichees.length === 0 ? (
                        <p>Aucune annonce trouvée.</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Titre</th>
                                    <th>Contenu</th>
                                    <th>Nom établissement</th>
                                    <th>Type d'annonce</th>
                                    <th>Image</th>
                                    <th>Traitement</th>
                                    <th>Actions</th>
                                    <th>Consulter la demande</th>
                                </tr>
                            </thead>

                            <tbody>
                                {annoncesAffichees.map((annonce) => (
                                    <tr key={annonce.idAnnonce}>
                                        <td>{annonce.idAnnonce}</td>

                                        <td>{annonce.titre}</td>

                                        <td>
                                            {annonce.contenu || "Aucun contenu"}
                                        </td>

                                        <td>
                                            {annonce.nomEtablissement || "—"}
                                        </td>

                                        <td>
                                            {annonce.typeAnnonce === "image" ? "Image" : "Texte"}
                                        </td>

                                        <td>
                                            {annonce.imageAnnonce ? "Image disponible" : "Aucune image"}
                                        </td>

                                        <td>
                                            <button
                                                className={
                                                    Number(annonce.estLu) === 1
                                                        ? "btn-traite"
                                                        : "btn-a-traiter"
                                                }
                                                onClick={() => marquerCommeTraitee(annonce.idAnnonce)}
                                                disabled={Number(annonce.estLu) === 1}
                                            >
                                                {Number(annonce.estLu) === 1 ? "Traité" : "À traiter"}
                                            </button>
                                        </td>
                                        <td>
                                            <button
                                                className="btn-supprimer"
                                                type="button"
                                                onClick={() => supprimerAnnonce(annonce.idAnnonce)}
                                            >
                                                Supprimer
                                            </button>

                                            <button
                                                className="btn-modifier"
                                                type="button"
                                                onClick={() => ouvrirModification(annonce)}
                                            >
                                                Modifier
                                            </button>
                                        </td>
                                        <td>
                                            <button
                                                className="btn-consulter"
                                                type="button"
                                                onClick={() => consulterAnnonce(annonce.idAnnonce)}
                                            >
                                                Consulter
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

             {chargementDetail && (
    <p>Chargement des informations de l'établissement...</p>
)}

    {/* LA FENÊTRE DE DÉTAIL DES ANNONCES */}
{annonceSelectionnee && (
    <div className="modal-demande">
        <div className="modal-demande-contenu">
        {/* EN-TÊTE */}
            <div className="detail-header">
                <div>
                    <h2>Détails de l'annonce</h2>
                </div>

                <button
                    className="detail-close"
                    onClick={() => setAnnonceSelectionnee(null)}
                >
                    ×
                </button>
            </div>

        {/* INFORMATIONS GÉNÉRALES */}
        <div className="detail-grid">

            <div className="detail-item">
                <span>Titre de l'annonce</span>
                <strong>{annonceSelectionnee.titre || "Sans titre"}</strong>
            </div>

            <div className="detail-item">
                <span>Date de publication</span>
                <strong>{annonceSelectionnee.dateAjout || "Non renseignée"}</strong>
            </div>

            <div className="detail-item">
                <span>Date d'expiration</span>
                <strong>{annonceSelectionnee.dateExpire || "Non renseignée"}</strong>
            </div>

            <div className="detail-item">
                <span>Type d'annonce</span>
                <strong>{annonceSelectionnee.typeAnnonce || "Texte"}</strong>
            </div>

            <div className="detail-item">
                <span>Établissement</span>
                <strong>{annonceSelectionnee.nomEtablissement || "Non renseigné"}</strong>
            </div>

        </div>

        {/* CONTENU */}
        <div className="detail-section">
            <h4>
                <i className="fa-solid fa-align-left"></i>
                Contenu de l'annonce
            </h4>

            <p className="detail-description">
                {annonceSelectionnee.contenu || "Aucun contenu fourni."}
            </p>
        </div>

        {/* IMAGE */}
        {annonceSelectionnee.imageAnnonce && (
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-image"></i>
                    Image de l'annonce
                </h4>

                <img
                    src={`http://localhost:8080${annonceSelectionnee.imageAnnonce}`}
                    alt={annonceSelectionnee.titre}
                    className="detail-image-annonce"
                />
            </div>
        )}

        {/* PIED DE FENÊTRE */}
        <div className="detail-footer">

            <button
                className={
                    Number(annonceSelectionnee.estLu) === 1
                        ? "btn-traite"
                        : "btn-a-traiter"
                }
                onClick={() => marquerCommeTraitee(annonceSelectionnee.idAnnonce)}
                disabled={Number(annonceSelectionnee.estLu) === 1}
            >
                {Number(annonceSelectionnee.estLu) === 1
                    ? "Traité"
                    : "À traiter"}
            </button>

            <button
                className="btn-fermer-detail"
                onClick={() => setAnnonceSelectionnee(null)}
            >
                Fermer
            </button>

        </div>
    </div>
    </div>
)}
        </section>
    );
}

export default Annonce;
