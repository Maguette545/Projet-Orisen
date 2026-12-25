import { useState, useEffect, use } from "react";
import axios from "axios";
import "../../styles/rubriqueAdmin.css"
import "../../styles/detailDemandeInscription.css"


function DemandeInscription() {
    const [demandes, setDemandes] = useState([])
    const [chargement, setChargement] = useState(false)
    const [erreur, setErreur] = useState("")
    const [rubriqueActive, setRubriqueActive] = useState("inscriptions");
    const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
    const [idRecherche, setIdRecherche] = useState("")
    const [demandeRecherche, setDemandeRecherche] = useState([]);
    const [afficherFormulaire, setAfficherFormulaire] = useState(false)

    const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
    const [chargementDetail, setChargementDetail] = useState(false);
    const [motifDecision, setMotifDecision] = useState("");
    const [chargementDecision, setChargementDecision] = useState(false);


    //Affichage de tout les DEMANDES
    useEffect(() =>{
        const recupereDemande = async () =>{
            setChargement(true)
            setErreur("")
            try {
                const token = localStorage.getItem("token")
                const response = await axios.get(`http://localhost:8080/api/etablis`,
                    {
                        headers:{
                            Authorization: `Bearer ${token}`
                        }
                    }
                )
                const demandesEnAttente = response.data.Etablis.filter(
                    etablissement => etablissement.statut === "en_attente"
                );

                console.log("Toutes les demandes :", response.data.Etablis);
                console.log("Demandes en attente :", demandesEnAttente);

                setDemandes(demandesEnAttente);

            } catch (error) {
                console.error(error);
                setErreur("Erreur lors de l'affichage de tout les demandes inscriptions")
                
            }finally{
                 setChargement(false)
            }
        }
        recupereDemande()
    }, [])

   
     //RECHERCHE UN SECTEUR PAR ID
    const rechercherDemandeParID = async (e) =>{
        e.preventDefault()
        if (!idRecherche.trim()) {
            setErreur("Saisir un nom pour lancer la recherche")
            setDemandeRecherche(null)
            setRechercheEffectuee(true)
            return
        }
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/etablisI/${idRecherche}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           setDemandeRecherche([response.data.etablis])
            setRechercheEffectuee(true)
        } catch (error) {
            setErreur("Recherche non effectuer")
            setRechercheEffectuee(true)
        }
    }
    // CONSULTE LES DEMANDES
    const consulterDemande = async (idEtablissement) =>{
        setChargementDetail(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get(`http://localhost:8080/api/etablisI/${idEtablissement}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           setDemandeSelectionnee(response.data.etablis)
           
        } catch (error) {
            setErreur("Impossible de consulter les demandes")
        
        }
        setChargementDetail(false)
    }
    // PERMET D OUVRIR LA JUSTIFICATIF
    const ouvrirJustificatif = async () => {
    try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
            `http://localhost:8080/api/etablisI/${demandeSelectionnee.idEtablissement}/justificatif`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                responseType: "blob"
            }
        );

        const fichier = new Blob(
            [response.data],
            { type: response.headers["content-type"] }
        );

        const url = window.URL.createObjectURL(fichier);

        window.open(url, "_blank");

    } catch (error) {
        console.error("Erreur lors de l'ouverture :", error);
        alert("Impossible d'ouvrir le justificatif.");
    }
};
    //FONCTION POUR VALIDATION ET SUSPENSION
    const updateStatutEtablis = async (statut) => {
    if (!demandeSelectionnee) return;

    const id = demandeSelectionnee.idEtablissement;

    if (
        ["refuse", "suspendu"].includes(statut) &&
        !motifDecision.trim()
    ) {
        alert("Veuillez renseigner le motif de cette décision.");
        return;
    }

    const confirmation = window.confirm(
        statut === "valide"
            ? "Voulez-vous valider cet établissement ?"
            : statut === "refuse"
            ? "Voulez-vous refuser cette demande ?"
            : "Voulez-vous suspendre cet établissement ?"
    );

    if (!confirmation) return;

    try {
        setChargementDecision(true);

        const token = localStorage.getItem("token");

        const response = await axios.patch(
            `http://localhost:8080/api/etablisI/${id}/statut`,
            {
                statut,
                motifDecision: motifDecision.trim()
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        alert(response.data.message);

        setDemandes(prev =>
            prev.filter(d => d.idEtablissement !== id)
        );

        setDemandeSelectionnee(null);
        setMotifDecision("");

    } catch (error) {
        console.error("Erreur :", error.response?.data || error);

        alert(
            error.response?.data?.message ||
            "Une erreur est survenue."
        );

    } finally {
        setChargementDecision(false);
    }
};

// POUR IDENTIFIER ET MARQUER LES DEMANDES TRAITER ET NON TRAITER
const marquerCommeTraite = async (idEtablissement) => {
    try {
        const token = localStorage.getItem("token");

        await axios.patch(
            `http://localhost:8080/api/etablissements/${idEtablissement}/traiter`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setDemandes(prev =>
            prev.map(demandes =>
                demandes.idEtablissement === idEtablissement
                    ? { ...demandes, estLu: 1 }
                    : demandes
            )
        );

    } catch (error) {
        console.error("Erreur :", error);
    }
};
    
     // DEMANDE A AFFICHER
    const demandeAffiches = rechercheEffectuee
    ? (demandeRecherche || [])
    : (demandes || []);

    return(
        <section className="gestion-section">

            {/* LES FORMULAIRE DE RECHERCHE */}
            <div className="recherche-container">
            <form className="form-recherche" onSubmit={rechercherDemandeParID}>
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
                    setDemandeRecherche(null);
                    setErreur("");
                    setRechercheEffectuee(false);
                    }}
                >
                    Réinitialiser
                </button>
            </form>
            </div>
           
             {/* TABLEAU DES DEMANDES INSCRIPTIONS */}
            {rubriqueActive === "inscriptions" && (
                <div className="table-container">
                    {chargement ? (
                        <p>Chargement des demandes...</p>
                    ) : demandeAffiches.length === 0 ? (
                        <p>Aucune demande trouvé.</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Région</th>
                                    <th>Adresse</th>
                                    <th>email</th>
                                    <th>Telephone</th>
                                    <th>Statut</th>
                                    <th>Traitement</th>
                                    <th>Consulter la demande</th>
                                </tr>
                            </thead>
                            <tbody>
                                { demandeAffiches.map((demande) => (
                                    <tr key={demande.idEtablissement}>
                                        <td>{demande.idEtablissement}</td>
                                        <td>{demande.nom}</td>
                                        <td>{demande.region}</td>
                                        <td>{demande.adresse}</td>
                                        <td>{demande.email}</td>
                                        <td>{demande.telephone}</td>
                                        <td>{demande.statut}</td>
                                        <td>
                                           <button
                                                className={demande.estLu === 1 ? "btn-traite" : "btn-a-traiter"}
                                                onClick={() => marquerCommeTraite(demande.idEtablissement)}
                                                disabled={demande.estLu === 1}
                                            >
                                                {demande.estLu === 1 ? "Traité" : "À traiter"}
                                            </button>
                                        </td> 
                                        <td>
                                            <button
                                            className="btn-modifier"
                                            onClick={() => consulterDemande(demande.idEtablissement)}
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

    {/*LA FENETRE DE DETAIL DES ETABLISSEMENTS*/}
{demandeSelectionnee && (
    <div className="modal-demande">
        <div className="modal-demande-contenu">

            {/* EN-TÊTE */}
            <div className="detail-header">
                <div>
                    <span className="detail-sous-titre">
                        GESTION DES INSCRIPTIONS
                    </span>
                    <h2>Détails de la demande</h2>
                    <p>Consultez les informations de cet établissement.</p>
                </div>

                <button
                    className="detail-close"
                    onClick={() => setDemandeSelectionnee(null)}
                >
                    ×
                </button>
            </div>

            {/* IDENTITÉ */}
            <div className="detail-identite">

                <div className="detail-logo">
                    {demandeSelectionnee.logo ? (
                        <img
                            src={`http://localhost:8080/uploads/etablissements/logos/${demandeSelectionnee.logo}`}
                            alt={`Logo de ${demandeSelectionnee.nom}`}
                        />
                    ) : (
                        <span>
                            {demandeSelectionnee.nom?.charAt(0)}
                        </span>
                    )}
                </div>

                <div className="detail-identite-info">
                    <h3>{demandeSelectionnee.nom}</h3>
                    <p>
                        <i className="fa-solid fa-location-dot"></i>
                        {demandeSelectionnee.region || "Région non renseignée"}
                    </p>
                </div>

                <span className={`detail-statut ${demandeSelectionnee.statut}`}>
                    {demandeSelectionnee.statut === "en_attente"
                        ? "En attente"
                        : demandeSelectionnee.statut}
                </span>
            </div>

            {/* INFORMATIONS */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-building"></i>
                    Informations générales
                </h4>

                <div className="detail-grid">

                    <div className="detail-item">
                        <span>Nom de l'établissement</span>
                        <strong>{demandeSelectionnee.nom || "Non renseigné"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Région</span>
                        <strong>{demandeSelectionnee.region || "Non renseignée"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Adresse</span>
                        <strong>{demandeSelectionnee.adresse || "Non renseignée"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Téléphone</span>
                        <strong>{demandeSelectionnee.telephone || "Non renseigné"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Adresse électronique</span>
                        <strong>{demandeSelectionnee.email || "Non renseigné"}</strong>
                    </div>

                    <div className="detail-item">
                        <span>Site web</span>
                        {demandeSelectionnee.siteWeb ? (
                            <a
                                href={demandeSelectionnee.siteWeb}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Visiter le site
                                <i className="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                        ) : (
                            <strong>Non renseigné</strong>
                        )}
                    </div>

                </div>
            </div>

            {/* DESCRIPTION */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-align-left"></i>
                    Présentation de l'établissement
                </h4>

                <p className="detail-description">
                    {demandeSelectionnee.description || 
                    "Aucune description n'a été fournie."}
                </p>
            </div>

            {/* FORMATIONS */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-graduation-cap"></i>
                    Formations proposées
                </h4>

                <div className="detail-formation">
                    {demandeSelectionnee.formation ? (
                        demandeSelectionnee.formation
                            .split(",")
                            .map((formation, index) => (
                                <span key={index}>
                                    {formation.trim()}
                                </span>
                            ))
                    ) : (
                        <p>Aucune formation renseignée.</p>
                    )}
                </div>
            </div>

            {/* JUSTIFICATIF */}
            <div className="detail-section">
                <h4>
                    <i className="fa-solid fa-file-shield"></i>
                    Document justificatif
                </h4>

                <div className="detail-document">
                    {demandeSelectionnee.justificatifs ? (
                        <>
                            <div className="detail-document-icon">
                                <i className="fa-solid fa-file-pdf"></i>
                            </div>

                            <div className="detail-document-info">
                                <strong>Document transmis</strong>
                                <span>
                                    {demandeSelectionnee.justificatifs}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="btn-document"
                                onClick={ouvrirJustificatif}
                            >
                                Consulter
                                <i className="fa-solid fa-arrow-up-right-from-square"></i>
                            </button>
                        </>
                    ) : (
                        <p>Aucun justificatif fourni.</p>
                    )}
                </div>
            </div>
            {/* MOTIF */}
            <div className="champ-motif">
                <label htmlFor="motifDecision">
                    Motif du refus (si nécessaire)
                </label>

                <textarea
                    id="motifDecision"
                    value={motifDecision}
                    onChange={(e) => setMotifDecision(e.target.value)}
                    placeholder="Expliquez pourquoi cette demande est refusée..."
                    rows="7"
                    />
            </div>

            {/* PIED DE FENÊTRE */}
        <div className="detail-footer">

            <button
                className="btn-valider"
                onClick={() => updateStatutEtablis("valide")}
                disabled={chargementDecision}
            >
                Valider
            </button>

            <button
                className="btn-refuser"
                onClick={() => updateStatutEtablis("refuse")}
                disabled={chargementDecision}
            >
                Refuser
            </button>

            <button
                className="btn-fermer-detail"
                onClick={() => {
                    setDemandeSelectionnee(null);
                    setMotifDecision("");
                }}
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


export default DemandeInscription