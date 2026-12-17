import { useState } from "react"
import { LuPencil, LuUserRound, LuMail } from "react-icons/lu"
import "../../styles/rubriqueProfilUser.css"
import axios from "axios"

function ProfilUtilisateur() {
    
    //RECUPERE LES INFORMATIONS DES UTILISATEURS CONNECES
    const user = JSON.parse(localStorage.getItem("user"))

    const [modification, setModification] = useState(false)
    const [nom, setNom] = useState(user?.nom || "")
    const [prenom, setPrenom] = useState(user?.prenom || "")
    const [email, setEmail] = useState(user?.email || "")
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
            const user = JSON.parse(localStorage.getItem("user"))
            // PREPARE LA MODIFICATION
            const donnéesUser = {
                nom: nom.trim(),
                prenom: prenom.trim(),
                email: email.trim()
            }

            const response = await axios.patch(`http://localhost:8080/api/update-user/${user.idUtilisateur}`,
                donnéesUser,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            //METTRE A JOUR LES INFORMAIONS
            const utilisateurModifie =  { ...user, ...donnéesUser}

            localStorage.setItem("user", JSON.stringify(utilisateurModifie))
            
            //REINITIALISER LE FORMULAIRE
            setNom(utilisateurModifie.nom)
            setPrenom(utilisateurModifie.prenom)
            setEmail(utilisateurModifie.email)

            setModification(false)

        } catch (error) {
            setErreur("Erreur lors de la mise a jour")
        } finally {
            setChargement(false)
        }
    }

    const annulerModification = () =>{
        setNom(user?.nom || "")
        setPrenom(user?.prenom || "")
        setEmail(user?.email || "")

        setModification(false)
    }

    return(
      <div className="profil-user">
        <div className="profil-entete">
            <div className="profil-avatar">
                <LuUserRound size={23}/>
            </div> 
            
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
                        <label>Prénom</label>
                        <div className="profil-input">
                            <LuUserRound size={23}/>
                            <input
                            type="text"
                            value={prenom}
                            onChange={(e) => setPrenom(e.target.value)}
                            readOnly = {!modification}
                            />
                        </div> 
                    </div> 

                    <div className="profil-champ">
                        <label>Nom</label>
                        <div className="profil-input">
                            <LuUserRound/>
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

                </div> 
            </section> 
        </div> 
      </div>  
    )
} 

export default ProfilUtilisateur