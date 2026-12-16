import { useState } from "react"
import { LuPencil, LuUserRound, LuMail } from "react-icons/lu"
import "../../styles/rubriqueProfilUser.css"

function ProfilUtilisateur() {

    //RECUPERE LES INFORMATIONS DES UTILISATEURS CONNECES
    const user = JSON.parse(localStorage.getItem("user"))

    const [modification, setModification] = useState(false)
    const [nom, setNom] = useState(user?.nom || "")
    const [prenom, setPrenom] = useState(user?.prenom || "")
    const [email, setEmail] = useState(user?.email || "")

    return(
      <div className="profil-user">
        <div className="profil-entete">
            <div className="profil-avatar">
                <LuUserRound size={23}/>
            </div> 
            <div className="">
                <h2> {user?.nom} {user?.prenom} </h2>
                <p>Mon espace personnel</p>
            </div>
            <section className="profil-informations">
                <div className="profil-titre">
                    <h3> Informations personnelles </h3>
                    <button
                        type="button"
                        onClick={() => setModification(!modification)}
                    >
                        <LuPencil size={23}/>
                        {modification ? "Annuler" : "Modifier"}
                    </button>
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
                            onChange={(e) => setPrenom(e.target.value)}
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