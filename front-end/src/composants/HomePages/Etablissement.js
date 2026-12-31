import {LuPencil} from 'react-icons/lu'
import { useEffect, useState } from "react";
import axios from "axios";


function Etablissement(props) {
     const [etablis, setEtablis] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");

    const [modification, setModification] = useState(false)
    const [formation, setFormation] = useState(etablis?.formation || "")
    const [justificatifs, setJustificatifs] = useState(etablis?.justificatifs || "")

     const [nouveauJustificatif, setNouveauJustificatif] = useState(etablis?.justificatifs || "")

    const etablissement = JSON.parse(localStorage.getItem("user"));

    // RECUPER LES DONNEES DES ETABLISSEMENTS
    useEffect(() => {
    const recupererFormations = async () => {
        try {
            const token = localStorage.getItem("token");

            if (!etablissement?.idEtablissement) {
                setErreur("Identifiant de l'établissement introuvable.");
                return;
            }

            const response = await axios.get(
                `http://localhost:8080/api/etablisI/${etablissement.idEtablissement}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            
            console.log("Données récupérées :", response.data);
            const data = response.data.etablis;
            setEtablis(data)

            setFormation(data.formation || "");
            setJustificatifs(data.justificatifs || "");

        } catch (error) {
            console.error(error.response?.data || error);
            setErreur("Impossible de récupérer les informations.");
        }
    };

    recupererFormations();
}, []);

    // MODIFIER UN UTILISATEUR
    const modifierFormation = async () =>{
        setChargement(true)
        setErreur("")
        try {
            //RECUPERE LE TOKEN
            const token = localStorage.getItem("token")
          
            // PREPARE LA MODIFICATION
           const formData = new FormData();

            formData.append("formation", formation.trim());
            formData.append("justificatifs", justificatifs.trim());

            // Ajouter le logo uniquement si un nouveau fichier est choisi
            if (nouveauJustificatif) {
                formData.append("justificatif", nouveauJustificatif);
            }

            const response = await axios.patch(`http://localhost:8080/api/update-etablis/${etablissement.idEtablissement}`,
                formData,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            const data = response.data.etablissement
             // ACTUALISER LES FORMATIONS DES ETABLISSEMENTS
             setEtablis(data);
              //METTRE A JOUR LES INFORMAIONS
             setFormation(data.formation || "")
            setJustificatifs(data.justificatifs || "")

            setModification(false)

        } catch (error) {
            setErreur("Erreur lors de la mise a jour")
        } finally {
            setChargement(false)
        }
    }

    const annulerModification = () =>{
        setFormation(etablis?.formation || "")
        setJustificatifs(etablis?.justificatifs || "")


        setModification(false)
    }

    return(
    <>
   
     <div className="profil-etablis">
            <div className="profil-entete">
                
                <section className="profil-informations">
                    <div className="profil-titre">
                        <h3> Informations personnelles </h3>
    
                        {!modification ? (
                            <button
                            type="button"
                            onClick={() => setModification(true) }
                        >
                            <LuPencil size={20}/>
                            Modifier
                        </button>
                        ) : (
                            <div className="profil-actions"> 
                            <button
                            type="button"
                            onClick={annulerModification }
                        >
                            Annuler
                        </button>
    
                        <button
                            type="button"
                            onClick={ () => {
                                console.log("clic sur Enregistrer");
                                
                                modifierFormation()
                            }}
                            disabled={chargement}
                        >
                            {chargement ? "Enregistrement ..." : "Enregistrer"}
                        </button>
                        </div>
                        ) }
                        
                    </div> 
    
                    <div className="profil-champs">

                        <div className="profil-champ">
                            <label>Formations proposées</label>
                            <div className="profil-input">
                                <input
                                type="text"
                                value={formation}
                                onChange={(e) => setFormation(e.target.value)}
                                required
                                readOnly = {!modification}
                                />
                            </div> 
                        </div> 
                        <div className="profil-champ">
                            <label>Document justificatif d'accréditation</label>
                            <div className="profil-input">
                                <input
                                 type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => setJustificatifs(e.target.files[0])}
                                required
                                readOnly = {!modification}
                                />
                            </div> 
                            <p>Joignez un document officiel au format PDF ou image.</p>
                        </div> 
                        
                    </div> 
                </section> 
            </div> 
          </div>  
    </>
  );
}


export default Etablissement;