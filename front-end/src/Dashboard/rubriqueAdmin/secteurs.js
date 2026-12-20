import { useState, useEffect } from "react";
import axios from "axios";
import "../../styles/rubriqueAdmin.css"


function Secteur() {
    const [secteurs, setSecteurs] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("")
    const [rubriqueActive, setRubriqueActive] = useState("secteurs");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
    const [secteurRecherche, setSecteurRecherche] = useState([]);
    const [nom, setNom] = useState("")
    const [description, setDescription] = useState("")
    const [nomRecherche, setNomRecherche] = useState("")
    const [idRecherche, setIdRecherche] = useState("")
    const [idUpdate, setIdUpdate] = useState("")
    const [idSupprimer, setIdSupprimer] = useState("")
    const [afficherFormulaire, setAfficherFormulaire] = useState(false)
    const [annonceRecherche, setAnnonceRecherche] = useState(null)

    //Creation d'un Secteur
    const creerSecteur = async (e) =>{
        e.preventDefault()
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.post(`http://localhost:8080/api/newSecteur`,
                {nom, description},
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            const nouveauSecteur = response.data.secteur;
            if (nouveauSecteur?.idSecteur) {
                setSecteurs((anciensSecteurs) => [
                    ...anciensSecteurs,
                    nouveauSecteur
                ]);
            }

            setNom("")
            setDescription("")
            setAfficherFormulaire(false)
            
        } catch (error) {
            setErreur("Erreur lors de la creation d'un secteur")
        }finally{
            setChargement(false)
        }

    }

    //Affichage de tout les secteurs
    useEffect(() =>{
        const recupereSecteur = async () =>{
            setChargement(true)
            setErreur("")
            try {
                const token = localStorage.getItem("token")
                const response = await axios.get(`http://localhost:8080/api/Secteurs`,
                    {
                        headers:{
                            Authorization: `Bearer ${token}`
                        }
                    }
                )
                console.log("Réponse reçue :", response.data);
                console.log("Secteurs récupérés :", response.data.secteur);
                setSecteurs(response.data.secteur)

            } catch (error) {
                console.error(error);
                setErreur("Erreur lors de l'affichage de tout les secteurs")
                
            }finally{
                 setChargement(false)
            }
        }
        recupereSecteur()
    }, [])

    // SUPPRIMER UN SECTEUR
    const supprimerSecteur = async (idSupprimer) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                setErreur("Session expirée. Veuillez vous reconnecter.");
                return;
            }
            const response = await axios.delete(
                `http://localhost:8080/api/delete-secteur/${idSupprimer}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            console.log(response.data);

            setSecteurs((anciennesSecteurs) =>
                anciennesSecteurs.filter(
                    (secteur) =>
                        secteur.idSecteur !== Number(idSupprimer)
                )
            );
            setIdSupprimer("");
            setErreur("");

            // Si l'annonce supprimée était celle recherchée
             {/*if (
                annonceRecherche &&
                Number(annonceRecherche.idSecteur) === Number(idSupprimer)
            ) {
                setAnnonceRecherche(null);
            } */}
        } catch (error) {
            console.error("Erreur Axios :", error.response?.data || error);
            setErreur(
                error.response?.data?.message ||
                "Impossible de supprimer cet secteur."
            );
        }
    };

    // MODIFIER UNE ANNONCE
    const updateSecteur = async (idUpdate) => {
        setChargement(true);

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                setErreur("Session expirée. Veuillez vous reconnecter.");
                return;
            }
            // Vérifier les champs
            if (!nom.trim() || !description.trim()) {
                setErreur("Tous les champs sont obligatoires.");
                return;
            }
            // Préparer les données
            const donneesSecteur = {
                nom: nom.trim(),
                description: description.trim(),
            };
            console.log("Données envoyées :", donneesSecteur);
            // Envoyer les modifications au backend
            const response = await axios.patch(
                `http://localhost:8080/api/update-secteur/${idUpdate}`,
                donneesSecteur,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("Réponse du serveur :", response.data);

            // Actualiser le secteur dans le tableau
            setSecteurs((anciennesSecteurs) =>
                anciennesSecteurs.map((ancienneSecteur) =>
                    Number(ancienneSecteur.idSecteur) === Number(idUpdate)
                        ? { ...ancienneSecteur, ...donneesSecteur }
                        : ancienneSecteur
                )
            );
            // Actualiser également le résultat de recherche
            setAnnonceRecherche((ancienneSecteur) =>
                ancienneSecteur &&
                Number(ancienneSecteur.idSecteur) === Number(idUpdate)
                    ? { ...ancienneSecteur, ...donneesSecteur }
                    : ancienneSecteur
            );
            // Réinitialiser les champs
            setNom("");
            setDescription("");
            setIdUpdate("");
            setErreur("");
            setAfficherFormulaire(false);

        } catch (error) {
            console.error(
                "Erreur Axios :", error.response?.data || error
            );
            setErreur(
                error.response?.data?.message || "Impossible de mettre à jour ce secteur."
            );

        } finally {
            setChargement(false);
        }
    };

    //RECHERCHE UN SECTEUR PAR NAME
    const rechercherSecteurParName = async (e) =>{
        e.preventDefault()
        if (!nomRecherche.trim()) {
            setErreur("Saisir un nom pour lancer la recherche")
            setSecteurRecherche(null)
            setRechercheEffectuee(true)
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/secteurRecherche/${nomRecherche}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            console.log("reponse", response.data.secteurs);
            
            setSecteurRecherche(response.data.secteurs)
            setRechercheEffectuee(true)
        } catch (error) {
            setErreur("Recherche non effectuer")
            setRechercheEffectuee(true)
        }
    }

     //RECHERCHE UN SECTEUR PAR ID
    const rechercherSecteurParID = async (e) =>{
        e.preventDefault()
        if (!idRecherche.trim()) {
            setErreur("Saisir un nom pour lancer la recherche")
            setSecteurRecherche(null)
            setRechercheEffectuee(true)
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/secteur-id/${idRecherche}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           setSecteurRecherche([response.data.secteur])
            setRechercheEffectuee(true)
        } catch (error) {
            setErreur("Recherche non effectuer")
            setRechercheEffectuee(true)
        }
    }


    //Ouvrir le formulaire de creation
    const ouvrirFormCreation = () =>{
        setAfficherFormulaire(true)
        setIdUpdate("")
        setNom("")
        setDescription("")
        setErreur("")
    } 
    //Ouvrir le formulaire de Modification
    const ouvrirModification = (secteur) =>{
        setIdUpdate(secteur.idSecteur)
        setNom(secteur.nom)
        setDescription(secteur.description)
        setErreur("")
        setAfficherFormulaire(true)
    } 
    //Fermer le formulaire
    const fermerFormulaire = () =>{
        setIdUpdate("")
        setNom("")
        setDescription("")
        setErreur("")
        setAfficherFormulaire(false)
    } 

     // ANNONCES A AFFICHER
    const  secteursAffiches = rechercheEffectuee ? secteurRecherche : secteurs;

    return(
        <section className="gestion-section">
            {/* LES FORMULAIRE DE RECHERCHE */}
            <div className="recherche-container">
            <form className="form-recherche" onSubmit={rechercherSecteurParName}>
                <input
                    type="text"
                    min="1"
                    placeholder="Rechercher par NOM"
                    value={nomRecherche}
                    onChange={(e) => setNomRecherche(e.target.value)}
                />

                <button className="btn-rechercher" type="submit">Rechercher</button>

                <button
                    type="button"
                    className="btn-réinitialiser"
                    onClick={() => {
                    setNomRecherche("");
                    setSecteurRecherche(null);
                    setErreur("");
                    setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>
            </form>
            {/* par ID */}
            <form className="form-recherche" onSubmit={rechercherSecteurParID}>
                <input
                    type="number"
                    min="1"
                    placeholder="Rechercher par ID"
                    value={idRecherche}
                    onChange={(e) => setIdRecherche(e.target.value)}
                />

                <button className="btn-rechercher"  type="submit">Rechercher</button>

                <button
                    type="button"
                     className="btn-réinitialiser"
                    onClick={() => {
                    setIdRecherche("");
                    setSecteurRecherche(null);
                    setErreur("");
                    setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>
            </form>
            </div>
            
            {/* BOUTON POUR CREER UN SECTEUR */}
            <button 
                type="button"
                className="btn-creer"
                onClick={() =>{
                    if (afficherFormulaire) {
                        fermerFormulaire()
                    } else {
                        ouvrirFormCreation()
                    }
                }}
            >
                {afficherFormulaire ? "Fermer le formulaire" : "Créer un secteur"}
            </button>
            {/* FORMULAIRE UNIQUE : CREATION ET MODIFICATION */}
            {afficherFormulaire && (
            <form className="form-gestion" onSubmit={(e) =>{
                e.preventDefault()
                if (idUpdate) {
                    updateSecteur(idUpdate)
                } else {
                    creerSecteur(e)
                }
            }
            }>
                <p>
                {idUpdate ? "Modifier un secteur" : "Créer un secteur"}
                </p>
                <label className="champ-formulaire">
                    Nom
                    <input
                        type="text"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        required
                    />
                </label>
                <label className="champ-formulaire">
                    Description
                    <textarea
                        type="text"
                        value={description}
                    onChange={(e) => setDescription(e.target.value)}
                        rows={15}
                        required
                    />
                </label>
                <button className="btn-enregistrer" type="submit" disabled={chargement}>
                    {chargement ? "Enregistrement..." : idUpdate
                     ? "Enregistrer les modifications" : "Publier le secteur"}
                </button>
                <button className="btn-annuler"
                    type="button"
                    onClick={fermerFormulaire}
                >
                    Annuler
                </button>
            </form>
            )}
            
             {/* TABLEAU DES SECTEURS */}
            {rubriqueActive === "secteurs" && (
                <div className="table-container">
                    {chargement ? (
                        <p>Chargement des secteurs...</p>
                    ) : secteursAffiches.length === 0 ? (
                        <p>Aucun secteur trouvé.</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Description</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                { secteursAffiches.map((secteur) => (
                                    <tr key={secteur.idSecteur}>
                                        <td>{secteur.idSecteur}</td>
                                        <td>{secteur.nom}</td>
                                        <td>{secteur.description}</td>
                                        <td>
                                            <button
                                            className="btn-supprimer"
                                                type="button"
                                                onClick={() => supprimerSecteur(secteur.idSecteur)  }
                                            >
                                                Supprimer
                                            </button>
                                            <button
                                               className="btn-modifier"
                                               type="button"
                                               onClick={() => ouvrirModification(secteur) }
                                            >
                                                Modifier
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </section>
    )
}


export default Secteur