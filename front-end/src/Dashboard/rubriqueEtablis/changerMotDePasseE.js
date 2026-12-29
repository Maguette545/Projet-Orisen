import { useState } from "react"
import { LuLockKeyhole, LuPencil } from "react-icons/lu"
import "../../styles/securiteRubriqueUser.css"
import axios from "axios"

function SecuriteEtablissement() {
    
    //RECUPERE LES INFORMATIONS DES UTILISATEURS CONNECES
    const etablis = JSON.parse(localStorage.getItem("user"))

    const [changer, setChanger] = useState(false)

    const [ancienMotDePasse, setAncienMotDePasse] = useState("")
    const [nouveauMotDePasse, setNouveauMotDePasse] = useState("")
    const [confirmerMotDePasse, setConfirmerMotDePasse] = useState("")

    const [message, setMessage] = useState("")
    const [erreur, setErreur] = useState("")
    const [chargement, setChargement] = useState(false)

    // MODIFIER UN UTILISATEUR
    const changerPassWord = async () =>{
        setErreur("")
        setMessage("")
        if (!nouveauMotDePasse || !confirmerMotDePasse || !confirmerMotDePasse) {
            setErreur("Tous les champs sont obligatoires")
            return
        }

        if (nouveauMotDePasse !== confirmerMotDePasse) {
            setErreur("Les deux mots de passe ne sont pas compatible")
            return    
        }

        setChargement(true)
        try {
            //RECUPERE LE TOKEN
            const token = localStorage.getItem("token")

            // PREPARE LA MODIFICATION
            const donnéesEtablis = { ancienMotDePasse, nouveauMotDePasse}
    
            const response = await axios.patch(`http://localhost:8080/api/updateEtablis-changer`,
                donnéesEtablis,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            
            setMessage(response.data.message)

            //REINITIALISER LE FORMULAIRE
            setAncienMotDePasse("")
            setNouveauMotDePasse("")
            setConfirmerMotDePasse("")

            setChanger(false)

        } catch (error) {
            setErreur("Erreur lors de la mise a jour")
        } finally {
            setChargement(false)
        }
    }

    const annulerModification = () =>{
       setAncienMotDePasse("")
       setNouveauMotDePasse("")
       setConfirmerMotDePasse("")
       setErreur("")
       setMessage("")
        setChanger(false)
    }

    return(
      <div className="securite-user">
        <div className="securite-entete">
            
            <section className="securite-informations">
                <div className="securite-titre">
                    <h3> Modifier mon mot de passe </h3>

                    {!changer ? (
                        <button
                        type="button"
                        onClick={() => setChanger(true) }
                    >
                        <LuPencil size={20}/>
                        Modifier
                    </button>
                    ) : (
                        <div className="securite-actions"> 
                        <button
                        type="button"
                        onClick={annulerModification }
                    >
                        Annuler
                    </button>

                    <button
                        type="button"
                        onClick={ changerPassWord }
                        disabled={chargement}
                    >
                        {chargement ? "Enregistrement ..." : "Enregistrer"}
                    </button>
                    </div>
                    ) }
                    
                </div> 

                <div className="securite-champs">
                    
                    <div className="securite-champ">
                        <label> Mot De Passe </label>
                        <div className="securite-input">
                            <LuLockKeyhole/>
                            <input
                            type="password"
                            value={ancienMotDePasse}
                            onChange={(e) => setAncienMotDePasse(e.target.value)}
                            readOnly = {!changer}
                            />
                        </div> 
                    </div> 

                    <div className="securite-champ">
                        <label> Nouveau mot de passe</label>
                        <div className="securite-input">
                            <LuLockKeyhole/>
                            <input
                            type="password"
                            value={nouveauMotDePasse}
                            onChange={(e) => setNouveauMotDePasse(e.target.value)}
                            readOnly = {!changer}
                            />
                        </div> 
                    </div> 
                    <div className="securite-champ">
                        <label>Confirmer le nouveau mot de passe </label>
                        <div className="securite-input">
                            <LuLockKeyhole/>
                            <input
                            type="password"
                            value={confirmerMotDePasse}
                            onChange={(e) => setConfirmerMotDePasse(e.target.value)}
                            readOnly = {!changer}
                            />
                        </div> 
                    </div> 

                </div> 
            </section> 
        </div> 
      </div>  
    )
} 

export default SecuriteEtablissement