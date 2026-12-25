import { useState, useEffect, use } from "react";
import axios from "axios";
import "../../styles/rubriqueAdmin.css"
import "../../styles/detailMetier.css"


function Metier() {
    const [metiers, setMetiers] = useState([])
    const [secteurs, setSecteurs] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("")
    const [rubriqueActive, setRubriqueActive] = useState("metiers");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
    const [metierRecherche, setMetierRecherche] = useState([]);
    const [nom, setNom] = useState("")
    const [description, setDescription] = useState("")
    const [formation, setFormation] = useState("")
    const [competence, setCompetence] = useState("")
    const [mission, setMission] = useState("")
    const [debouche, setDebouche] = useState("")
    const [idSecteur, setIdSecteur] = useState("")
    const [nomRecherche, setNomRecherche] = useState("")
    const [idRecherche, setIdRecherche] = useState("")
    const [idUpdate, setIdUpdate] = useState("")
    const [idSupprimer, setIdSupprimer] = useState("")
    const [afficherFormulaire, setAfficherFormulaire] = useState(false)
    const [annonceRecherche, setAnnonceRecherche] = useState(null)
    const [metierSelectionne, setMetierSelectionne] = useState(null);

    //Creation d'un METIER
    const creerMetier = async (e) =>{
        e.preventDefault()
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.post(`http://localhost:8080/api/newMetier`,
                {nom, description, formation, mission, competence, debouche, idSecteur: Number(idSecteur)},
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            const nouveauMetier = response.data.metier;
            if (nouveauMetier?.idMetier) {
                setMetiers((anciensMetiers) => [
                    ...anciensMetiers,
                    nouveauMetier
                ]);
            }

            setNom("")
            setDescription("")
            setFormation("")
            setMission("")
            setCompetence("")
            setDebouche("")
            setIdSecteur("")
            setAfficherFormulaire(false)
            
        } catch (error) {
            setErreur("Erreur lors de la creation du metier")
        }finally{
            setChargement(false)
        }

    }

    //Affichage de tout les METIERS
    useEffect(() =>{
        const recupereMetier = async () =>{
            setChargement(true)
            setErreur("")
            try {
                const token = localStorage.getItem("token")
                const response = await axios.get(`http://localhost:8080/api/Metiers`,
                    {
                        headers:{
                            Authorization: `Bearer ${token}`
                        }
                    }
                )
                console.log("Réponse reçue :", response.data);
                console.log("Metiers récupérés :", response.data.metier);
                setMetiers(response.data.metier)

            } catch (error) {
                console.error(error);
                setErreur("Erreur lors de l'affichage de tout les metiers")
                
            }finally{
                 setChargement(false)
            }
        }
        recupereMetier()
    }, [])

    // SUPPRIMER UNE METIER
    const supprimerMetier = async (idSupprimer) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                setErreur("Session expirée. Veuillez vous reconnecter.");
                return;
            }
            const response = await axios.delete(
                `http://localhost:8080/api/delete-metier/${idSupprimer}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            console.log(response.data);

            setMetiers((anciennesMetiers) =>
                anciennesMetiers.filter(
                    (metier) =>
                        metier.idMetier !== Number(idSupprimer)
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
                "Impossible de supprimer ce metier."
            );
        }
    };

    // MODIFIER UNE METIER
    const updateMetier = async (idUpdate) => {
        setChargement(true);

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                setErreur("Session expirée. Veuillez vous reconnecter.");
                return;
            }
            // Vérifier les champs
            if (!nom.trim() || !description.trim() || !formation.trim() || !mission.trim() || 
                !competence.trim() || !debouche.trim()) {
                setErreur("Tous les champs sont obligatoires.");
                return;
            }
            // Préparer les données
            const donneesMetier = {
                nom: nom.trim(),
                description: description.trim(),
                formation: formation.trim(),
                competence: competence.trim(),
                mission: mission.trim(),
                debouche: debouche.trim(),
                idSecteur: Number(idSecteur)
            };
            console.log("Données envoyées :", donneesMetier);
            // Envoyer les modifications au backend
            const response = await axios.patch(
                `http://localhost:8080/api/update-metier/${idUpdate}`,
                donneesMetier,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("Réponse du serveur :", response.data);

            // Actualiser le metier dans le tableau
            setMetiers((anciennesMetiers) =>
                anciennesMetiers.map((ancienneMetier) =>
                    Number(ancienneMetier.idMetier) === Number(idUpdate)
                        ? { ...ancienneMetier, ...donneesMetier }
                        : ancienneMetier
                )
            );
            // Actualiser également le résultat de recherche
            setMetierRecherche((ancienneMetier) =>
                ancienneMetier &&
                Number(ancienneMetier.idMetier) === Number(idUpdate)
                    ? { ...ancienneMetier, ...donneesMetier }
                    : ancienneMetier
            );
            // Réinitialiser les champs
            setNom("");
            setDescription("");
            setFormation("");
            setCompetence("");
            setMission("");
            setDebouche("");
            setIdUpdate("");
            setErreur("");
            setAfficherFormulaire(false);

        } catch (error) {
            setErreur(
                error.response?.data?.message || "Impossible de mettre à jour ce metier."
            );

        } finally {
            setChargement(false);
        }
    };

    //RECHERCHE UN SECTEUR PAR NAME
    const rechercherMetierParName = async (e) =>{
        e.preventDefault()
        if (!nomRecherche.trim()) {
            setErreur("Saisir un nom pour lancer la recherche")
            setMetierRecherche(null)
            setRechercheEffectuee(true)
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/metiers/${nomRecherche}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }   
            )
            console.log("reponse", response.data.mot);
            
            setMetierRecherche(response.data.mot)
            setRechercheEffectuee(true)
        } catch (error) {
            setErreur("Recherche non effectuer")
            setRechercheEffectuee(true)
        }
    }

     //RECHERCHE UN SECTEUR PAR ID
    const rechercherMetierParID = async (e) =>{
        e.preventDefault()
        if (!idRecherche.trim()) {
            setErreur("Saisir un nom pour lancer la recherche")
            setMetierRecherche(null)
            setRechercheEffectuee(true)
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/metier-id/${idRecherche}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           setMetierRecherche([response.data.metier])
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
        setFormation("")
        setMission("")
        setDebouche("")
        setCompetence("")
        setIdSecteur("")
        setErreur("")
    } 
    //Ouvrir le formulaire de Modification
    const ouvrirModification = (metier) =>{

        setIdUpdate(metier.idMetier)
        setNom(metier.nom)
        setDescription(metier.description)
        setFormation(metier.formation)
        setMission(metier.mission)
        setCompetence(metier.competence)
        setDebouche(metier.debouche)
        setIdSecteur(String(metier.idSecteur))
        setErreur("")
        setAfficherFormulaire(true)
    } 
    //Fermer le formulaire
    const fermerFormulaire = () =>{
        setIdUpdate("")
        setNom("")
        setDescription("")
        setFormation("")
        setMission("")
        setCompetence("")
        setDebouche("")
        setIdSecteur("")
        setErreur("")
        setAfficherFormulaire(false)
    } 
    // POUR AFFICHER LE DETAILS DES METIERS
    const consulterMetier = (metier) => {
    setMetierSelectionne(metier);
    };

     // METIERS A AFFICHER
    const  metiersAffiches = rechercheEffectuee ? metierRecherche : metiers;

    return(
        <section className="gestion-section">
            {/* LES FORMULAIRE DE RECHERCHE */}
            <div className="recherche-container">
            <form className="form-recherche" onSubmit={rechercherMetierParName}>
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
                    setMetierRecherche(null);
                    setErreur("");
                    setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>
            </form>
            {/* par ID */}
            <form className="form-recherche" onSubmit={rechercherMetierParID}>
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
                    setMetierRecherche(null);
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
                    updateMetier(idUpdate)
                } else {
                    creerMetier(e)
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
                <label className="champ-formulaire">
                    Formation
                    <textarea
                        type="text"
                        value={formation}
                    onChange={(e) => setFormation(e.target.value)}
                        placeholder="Une formation par ligne"
                        rows={15}
                        required
                    />
                </label>
                <label className="champ-formulaire">
                    Mission
                    <textarea
                        type="text"
                        value={mission}
                    onChange={(e) => setMission(e.target.value)}
                        placeholder="Une Mission par ligne"
                        rows={15}
                        required
                    />
                </label>
                <label className="champ-formulaire">
                    Competence
                    <textarea
                        type="text"
                        value={competence}
                    onChange={(e) => setCompetence(e.target.value)}
                        placeholder="Une compétence par ligne"
                        rows={15}
                        required
                    />
                </label>
                 <label className="champ-formulaire">
                    Debouche
                    <textarea
                        type="text"
                        value={debouche}
                    onChange={(e) => setDebouche(e.target.value)}
                        placeholder="Un débouché par ligne"
                        rows={15}
                        required
                    />
                </label>
                <label className="champ-formulaire">
                    Choisir un secteur
                <select 
                    value={idSecteur}   
                    onChange={(e) => setIdSecteur(e.target.value)}
                >
                    {secteurs.map((secteur) =>(
                        <option
                            key={secteur.idSecteur}
                            value={secteur.idSecteur}
                        >
                            {secteur.nom}
                        </option>
                    ))}
                </select>
                </label>
                <button className="btn-enregistrer" type="submit" disabled={chargement}>
                    {chargement ? "Enregistrement..." : idUpdate
                     ? "Enregistrer les modifications" : "Publier le metier"}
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
            {rubriqueActive === "metiers" && (
                <div className="table-container">
                    {chargement ? (
                        <p>Chargement des secteurs...</p>
                    ) : metiersAffiches.length === 0 ? (
                        <p>Aucun metier trouvé.</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Description</th>
                                    <th>idSecteur</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                { metiersAffiches.map((metier) => (
                                    <tr key={metier.idMetier}>
                                        <td>{metier.idMetier}</td>
                                        <td>{metier.nom}</td>
                                        <td>{metier.description}</td>
                                        <td>{metier.idSecteur}</td>
                                        <td>
                                             <button  
                                             className="btn-modifier"
                                                type="button"
                                             onClick={() => consulterMetier(metier)}>
                                                Consulter
                                            </button>
                                            <button
                                            className="btn-supprimer"
                                                type="button"
                                                onClick={() => supprimerMetier(metier.idMetier)  }
                                            >
                                                Supprimer
                                            </button>
                                            <button
                                               className="btn-modifier"
                                               type="button"
                                               onClick={() => ouvrirModification(metier) }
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

            {metierSelectionne && (
    <div className="metier-modal-overlay">
        <div className="metier-modal">

            <div className="metier-modal-header">
                <h2>Détails du métier</h2>

                <button
                    type="button"
                    onClick={() => setMetierSelectionne(null)}
                    className="metier-modal-close"
                >
                    ×
                </button>
            </div>

            <div className="metier-modal-body">

                <h3>{metierSelectionne.nom}</h3>

                <div className="metier-detail-section">
                    <h4>Description</h4>
                    <p>{metierSelectionne.description || "Non renseignée"}</p>
                </div>

                {[
                    { titre: "Formation", valeur: metierSelectionne.formation },
                    { titre: "Missions", valeur: metierSelectionne.mission },
                    { titre: "Compétences", valeur: metierSelectionne.competence },
                    { titre: "Débouchés", valeur: metierSelectionne.debouche }
                ].map((element, index) => (
                    <div className="metier-detail-section" key={index}>
                        <h4>{element.titre}</h4>

                        {element.valeur ? (
                            <ul>
                                {element.valeur.split(",").map((item, i) => (
                                    <li key={i}>{item.trim()}</li>
                                ))}
                            </ul>
                        ) : (
                            <p>Non renseigné</p>
                        )}
                    </div>
                ))}

                <div className="metier-detail-section">
                    <h4>Secteur</h4>
                    <p>{metierSelectionne.idSecteur}</p>
                </div>

            </div>

            <div className="metier-modal-footer">
                <button
                    type="button"
                    onClick={() => setMetierSelectionne(null)}
                >
                    Fermer
                </button>
            </div>

        </div>
    </div>
)}
        </section>
    )
}


export default Metier