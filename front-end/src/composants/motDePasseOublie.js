import { useState } from "react"
import { LuLockKeyhole, LuMail, LuArrowLeft } from "react-icons/lu"
import { Link } from "react-router-dom"
import "../styles/motDePasseOublie.css"
import axios from "axios"

function MotDePasseOublie() {

    const [email, setEmail] = useState("")
    const [message, setMessage] = useState("")
    const [erreur, setErreur] = useState("")
    const [chargement, setChargement] = useState(false)

    // MODIFIER UN UTILISATEUR
    const envoyerDemande = async (e) =>{
        e.preventDefault()
        setErreur("")
        setMessage("")
        if (!email.trim()) {
            setErreur("Veuiller saisir votre adresse e-mail")
            return
        }

        setChargement(true)
        try {

            const response = await axios.post(`http://localhost:8080/api/password-oublie`,
                {email: email.trim()}
            )
            
            setMessage(response.data.message)

            //REINITIALISER LE FORMULAIR
            setEmail("")


        } catch (error) {
            setErreur("Une erreur est survenue. Veuiller réessayer")
        } finally {
            setChargement(false)
        }
    }

    return(
      <main className="motdepasse-page">
            <section className="motdepasse-carte">

                <div className="motdepasse-icone">
                    <LuLockKeyhole size={30} />
                </div>

                <h2>Mot de passe oublié ?</h2>

                <p className="motdepasse-description">
                    Saisissez l'adresse e-mail associée à votre compte.
                    Vous recevrez un lien pour réinitialiser votre mot de passe.
                </p>

                <form onSubmit={envoyerDemande}>

                    <label htmlFor="email">Adresse e-mail</label>

                    <div className="motdepasse-input">
                        <LuMail size={20} />

                        <input
                            id="email"
                            type="email"
                            placeholder="exemple@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {message && (
                        <p className="message-succes">{message}</p>
                    )}

                    {erreur && (
                        <p className="message-erreur">{erreur}</p>
                    )}

                    <button type="submit" disabled={chargement}>
                        {chargement ? "Envoi en cours..." : "Envoyer le lien"}
                    </button>

                </form>

                <Link to="/login" className="motdepasse-retour">
                    <LuArrowLeft size={17} />
                    Retour à la connexion
                </Link>

            </section>
        </main>
    )
} 

export default MotDePasseOublie