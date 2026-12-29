import "../../styles/annonceEtablis.css"
import { useEffect, useState } from "react";
import axios from "axios";

function Annonce() {
    const [annonces, setAnnonces] = useState([]);
    const [chargement, setChargement] = useState(false);
    const [erreur, setErreur] = useState("");
    const [idRecherche, setIdRecherche] = useState("");
    const [rubriqueActive, setRubriqueActive] = useState("Annonces");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
    const [annonceRecherche, setAnnonceRecherche] = useState("");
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
                "http://localhost:8080/api/newAnnoncee",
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
    const recupereAnnonceEtablis = async () => {
            setChargement(true);

            try {
                setErreur("");

                const token = localStorage.getItem("token");

                const response = await axios.get(
                    "http://localhost:8080/api/annonces/etablissement",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                console.log("Annonces reçues :", response.data);
                
                setAnnonces(response.data.annonces || []);
                setRechercheEffectuee(false);
                setAnnonceRecherche("");

            } catch (error) {
                console.error(error);
                setErreur("Impossible de récupérer toutes les annonces.");
            } finally {
                setChargement(false);
            }
        };

    useEffect(() => {
        recupereAnnonceEtablis();
    }, []);

    // RECHERCHER UNE ANNONCE
   const rechercherAnnonces = async (e) => {
    e.preventDefault();
    if (!annonceRecherche || !annonceRecherche.trim()) {
        setRechercheEffectuee(false);
        await recupereAnnonceEtablis();
        return;
    }

    try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
            "http://localhost:8080/api/rechercher-annonces-etablis",
            {
                params: {
                    recherche: annonceRecherche.trim()
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
      console.log("Résultat reçu :", response.data.annonces);
        setAnnonces(response.data.annonces);
        setRechercheEffectuee(true);

    } catch (error) {
        console.error(
            "Erreur recherche :",
            error.response?.data || error.message
        );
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
                `http://localhost:8080/api/delete-annonce-etablis/${idSupprimer}`,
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
                setAnnonceRecherche("");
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
            `http://localhost:8080/api/update-annonce-etablis/${idUpdate}`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        console.log("Réponse du serveur :", response.data);

        // Actualiser le tableau après modification
            await  recupereAnnonceEtablis();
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
    

    // ANNONCES A AFFICHER
    const annoncesAffichees = annonces;

    return (
        <section className="gestion-section-etablis">
            {/* RECHERCHE PAR ID */}
            <div className="recherche-container-etablis">
                    <form className="form-recherche-etablis" onSubmit={rechercherAnnonces}>
                        <input
                            type="text"
                            placeholder="Rechercher par titre"
                            value={annonceRecherche}
                            onChange={(e) => setAnnonceRecherche(e.target.value)}
                        />

                        <button className="btn-rechercher-etablis" type="submit">
                            Rechercher
                        </button>

                        <button
                            type="button"
                            className="btn-réinitialiser-etablis"
                            onClick={() => {
                                setAnnonceRecherche("");
                                setErreur("");
                                setRechercheEffectuee(false);
                                recupereAnnonceEtablis();
                            }}
                        >
                            Réinitialiser
                        </button>
                    </form>
                </div>
            
            {/* BOUTON CREER UNE ANNONCE */}
            <button
                type="button"
                className="btn-creer-etablis"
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
                <p className="message-erreur-etablis">{erreur}</p>
            )}
            {/* FORMULAIRE UNIQUE : CREATION ET MODIFICATION */}
            {afficherFormulaire && (
                <form className="form-gestion-etablis"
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
                    <label className="champ-formulaire-etablis" >
                        Titre
                        <input
                            type="text"
                            value={titre}
                            onChange={(e) => setTitre(e.target.value)}
                            required
                        />
                    </label>
                    <label className="champ-formulaire-etablis">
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
                    <label className="champ-formulaire-etablis">
                        Date d'expiration
                        <input
                            type="date"
                            value={dateExpire}
                            onChange={(e) => setDateExpire(e.target.value)}
                            required
                        />
                    </label>
                    <button className="btn-enregistrer-etablis" type="submit" disabled={chargement}>
                        {chargement ? "Enregistrement..." : idUpdate
                         ? "Enregistrer les modifications" : "Publier l'annonce"}
                    </button>
                    <button className="btn-annuler-etablis"
                        type="button"
                        onClick={fermerFormulaire}
                    >
                        Annuler
                    </button>
                </form>
            )}

            {/* TABLEAU DES ANNONCES */}
            {rubriqueActive === "Annonces" && (
                <div className="table-container-etablis">
                    {chargement ? (
                        <p>Chargement des annonces...</p>
                    ) : annoncesAffichees.length === 0 ? (
                        <p>Aucune annonce trouvée.</p>
                    ) : (
                        <table className="users-table-etablis">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Titre</th>
                                    <th>Contenu</th>
                                    <th>Type d'annonce</th>
                                    <th>Image</th>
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
                                            {annonce.typeAnnonce === "image" ? "Image" : "Texte"}
                                        </td>

                                        <td>
                                            {annonce.imageAnnonce ? (
                                                <img
                                                    src={`http://localhost:8080${annonce.imageAnnonce}`}
                                                    alt={annonce.titre}
                                                    width="100"
                                                />
                                            ) : (
                                                "Aucune image"
                                            )}
                                        </td>

                                        <td>
                                            <button
                                                className="btn-supprimer-etablis"
                                                type="button"
                                                onClick={() => supprimerAnnonce(annonce.idAnnonce)}
                                            >
                                                Supprimer
                                            </button>

                                            <button
                                                className="btn-modifier-etablis"
                                                type="button"
                                                onClick={() => ouvrirModification(annonce)}
                                            >
                                                Modifier
                                            </button>
                                        </td>
                                        <td>
                                            <button
                                                className="btn-consulter-etablis"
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
    <div className="modal-demande-etablis">
        <div className="modal-demande-contenu-etablis">
        {/* EN-TÊTE */}
            <div className="detail-header-etablis">
                <div>
                    <h2>Détails de l'annonce</h2>
                </div>

                <button
                    className="detail-close-etablis"
                    onClick={() => setAnnonceSelectionnee(null)}
                >
                    ×
                </button>
            </div>

        {/* INFORMATIONS GÉNÉRALES */}
        <div className="detail-grid-etablis">

            <div className="detail-item-etablis">
                <span>Titre de l'annonce</span>
                <strong>{annonceSelectionnee.titre || "Sans titre"}</strong>
            </div>

            <div className="detail-item-etablis">
                <span>Date de publication</span>
                <strong>{annonceSelectionnee.dateAjout || "Non renseignée"}</strong>
            </div>

            <div className="detail-item-etablis">
                <span>Date d'expiration</span>
                <strong>{annonceSelectionnee.dateExpire || "Non renseignée"}</strong>
            </div>

            <div className="detail-item-etablis">
                <span>Type d'annonce</span>
                <strong>{annonceSelectionnee.typeAnnonce || "Texte"}</strong>
            </div>

            <div className="detail-item-etablis">
                <span>Établissement</span>
                <strong>{annonceSelectionnee.nomEtablissement || "Non renseigné"}</strong>
            </div>

        </div>

        {/* CONTENU */}
        <div className="detail-section-etablis">
            <h4>
                <i className="fa-solid fa-align-left"></i>
                Contenu de l'annonce
            </h4>

            <p className="detail-description-etablis">
                {annonceSelectionnee.contenu || "Aucun contenu fourni."}
            </p>
        </div>

        {/* IMAGE */}
        {annonceSelectionnee.imageAnnonce && (
            <div className="detail-section-etablis">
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
        <div className="detail-footer-etablis">

            <button
                className="btn-fermer-detail-etablis"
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
