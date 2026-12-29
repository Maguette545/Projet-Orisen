import { useState, useEffect } from "react"
import { LuPencil, LuBuilding2, LuPhone, LuMapPin, LuGlobe, LuMap, LuMail,
         LuAlignLeft, LuImage } from "react-icons/lu"
import "../../styles/profilEtablissement.css"
import axios from "axios"

function MonEtablissement() {
    
    const [modification, setModification] = useState(false)
    const [etablis, setEtablis] = useState(null)

    const [nom, setNom] = useState(etablis?.nom || "")
    const [region, setRegion] = useState(etablis?.region || "")
    const [email, setEmail] = useState(etablis?.email || "")
    const [telephone, setTelephone] = useState(etablis?.telephone || "")
    const [adresse, setAdresse] = useState(etablis?.adresse || "")
    const [siteWeb, setSiteWeb] = useState(etablis?.siteWeb || "")
    const [description, setDescription] = useState(etablis?.description || "")

    const [logo, setLogo] = useState("");
    const [nouveauLogo, setNouveauLogo] = useState(null);
    const [apercuLogo, setApercuLogo] = useState("");
    const formData = new FormData();

    if (nouveauLogo) {
        formData.append("logo", nouveauLogo);
    }
    const [users, setUsers] = ("")
    const [idUpdate, setIdUpdate] = ("")
    const [erreur, setErreur] = useState("")
    const [chargement, setChargement] = useState(false)

    //RECUPERE LES INFORMATIONS DES UTILISATEURS CONNECES
    //Cette ligne récupère les informations de l'utilisateur connecté depuis le localStorage et les transforme en objet JavaScript.
    const etablissement = JSON.parse(localStorage.getItem("user"));

    // RECUPER LES DONNEES DES ETABLISSEMENTS
    useEffect(() => {
    const recupererEtablissement = async () => {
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
console.log("Logo :", data.logo);
            setNom(data.nom || "");
            setEmail(data.email || "");
            setRegion(data.region || "");
            setTelephone(data.telephone || "");
            setAdresse(data.adresse || "");
            setSiteWeb(data.siteWeb || "");
            setDescription(data.description || "");
            setLogo(data.logo || "");

        } catch (error) {
            console.error(error.response?.data || error);
            setErreur("Impossible de récupérer les informations.");
        }
    };

    recupererEtablissement();
}, []);

    // MODIFIER UN UTILISATEUR
    const modifierEtablis = async () =>{
        setChargement(true)
        setErreur("")
        try {
            //RECUPERE LE TOKEN
            const token = localStorage.getItem("token")
          
            // PREPARE LA MODIFICATION
           const formData = new FormData();

            formData.append("nom", nom.trim());
            formData.append("email", email.trim());
            formData.append("region", region.trim());
            formData.append("telephone", telephone.trim());
            formData.append("adresse", adresse.trim());
            formData.append("siteWeb", siteWeb.trim());
            formData.append("description", description.trim());

            // Ajouter le logo uniquement si un nouveau fichier est choisi
            if (nouveauLogo) {
                formData.append("logo", nouveauLogo);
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
             // ACTUALISER LES DONNÉES DU PROFIL
             setEtablis(data);
              //METTRE A JOUR LES INFORMAIONS
             setNom(data.nom || "")
            setRegion(data.region || "")
            setEmail(data.email || "")
            setAdresse(data.adresse || "")
            setTelephone(data.telephone || "")
            setDescription(data.description || "")
            setSiteWeb(data.siteWeb || "")
            setLogo(data.logo || "")

            // Réinitialiser le nouveau logo
            setNouveauLogo(null);
            setApercuLogo("");
  
              // Mise à jour du localStorage
             localStorage.setItem(
            "user",
            JSON.stringify({
                ...etablissement,
                nom: data.nom,
                email: data.email,
                logo: data.logo
            })
        );

            setModification(false)

        } catch (error) {
            setErreur("Erreur lors de la mise a jour")
        } finally {
            setChargement(false)
        }
    }

    const annulerModification = () =>{
        setNom(etablis?.nom || "")
        setRegion(etablis?.region || "")
        setEmail(etablis?.email || "")
        setAdresse(etablis?.adresse || "")
        setTelephone(etablis?.telephone || "")
        setDescription(etablis?.description || "")
        setSiteWeb(etablis?.siteWeb || "")
        setLogo(etablis?.logo || "")

        setModification(false)
    }

    return(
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
                            
                            modifierEtablis()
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
                        <label>Nom etablissement</label>
                        <div className="profil-input">
                            <LuBuilding2 size={23}/>
                            <input
                            type="text"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 
        
                    <div className="profil-champ">
                        <label>Adresse e-mail</label>
                        <div className="profil-input">
                            <LuMail/>
                            <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 

                    <div className="profil-champ">
                        <label>Region</label>
                        <div className="profil-input">
                            <LuMap/>
                            <input
                            type="text"
                            value={region}
                            onChange={(e) => setRegion(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 
                    <div className="profil-champ">
                        <label>Adresse</label>
                        <div className="profil-input">
                            <LuMapPin/>
                            <input
                            type="text"
                            value={adresse}
                            onChange={(e) => setAdresse(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 

                    <div className="profil-champ">
                        <label>Telephone</label>
                        <div className="profil-input">
                            <LuPhone/>
                            <input
                            type="tel"
                            value={telephone}
                            onChange={(e) => setTelephone(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 

                    <div className="profil-champ">
                        <label>Site Internet</label>
                        <div className="profil-input">
                            <LuGlobe/>
                            <input
                            type="text"
                            value={siteWeb}
                            onChange={(e) => setSiteWeb(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 

                    <div className="profil-champ">
                        <label>Description</label>
                        <div className="profil-input">
                            <LuAlignLeft/>
                            <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 
                    <div className="profil-champ">
                        <label><LuImage/>Logo de l'établissement</label>
                        
                        {logo && (
                            <img
                                src={`http://localhost:8080/uploads/etablissements/logos/${logo}`}
                                alt="Logo de l'établissement"
                                className="logo-etablissement"
                            />
                        )}

                        {modification && (
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const fichier = e.target.files[0];

                                    if (fichier) {
                                        setNouveauLogo(fichier);
                                        setApercuLogo(URL.createObjectURL(fichier));
                                    }
                                }}
                            />
                        )}
                    </div>

                </div> 
            </section> 
        </div> 
      </div>  
    )
} 

export default MonEtablissement