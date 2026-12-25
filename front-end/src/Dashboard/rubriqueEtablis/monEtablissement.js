import { useState } from "react"
import { LuPencil, LuBuilding2, LuPhone, LuMapPin, LuGlobe, LuMap, LuMail,
         LuAlignLeft, LuImage } from "react-icons/lu"
import "../../styles/rubriqueProfilUser.css"
import axios from "axios"

function MonEtablissement() {
    
    //RECUPERE LES INFORMATIONS DES UTILISATEURS CONNECES
    //Cette ligne récupère les informations de l'utilisateur connecté depuis le localStorage et les transforme en objet JavaScript.
    const etablis= JSON.parse(localStorage.getItem("etablis"))

    const [modification, setModification] = useState(false)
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

    // MODIFIER UN UTILISATEUR
    const modifierUser = async () =>{
        setChargement(true)
        setErreur("")
        try {
            //RECUPERE LE TOKEN
            const token = localStorage.getItem("token")
            //RECUPERE LES INFORMATIONS DE L UTILISATEUR
            const etablis = JSON.parse(localStorage.getItem("etablis"))
            // PREPARE LA MODIFICATION
            const donnéesUser = {
                nom: nom.trim(),
                email: email.trim()
            }

            const response = await axios.patch(`http://localhost:8080/api/update-etablis/${etablis.idUtilisateur}`,
                donnéesUser,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            //METTRE A JOUR LES INFORMAIONS
            const utilisateurModifie =  { ...etablis, ...donnéesUser}

            localStorage.setItem("etablis", JSON.stringify(utilisateurModifie))
            
            //REINITIALISER LE FORMULAIRE
            setNom(utilisateurModifie.nom)
            
            setEmail(utilisateurModifie.email)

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
                            
                            modifierUser()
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
                        <label>Logo de l'établissement</label>

                        <div className="profil-input">
                            <LuImage />

                            {apercuLogo || logo ? (
                                <img
                                    src={
                                        apercuLogo ||
                                        `http://localhost:8080/uploads/etablissements/${logo}`
                                    }
                                    alt="Logo de l'établissement"
                                    className="profil-logo"
                                />
                            ) : (
                                <span>Aucun logo disponible</span>
                            )}
                        </div>

                        {modification && (
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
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