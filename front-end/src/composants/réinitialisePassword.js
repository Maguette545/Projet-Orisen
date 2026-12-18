import { useState } from "react"
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";

import "../styles/reinitialisePassword.css"

function ReinitialisePassWord() {
      // Récupérer le token présent dans l'URL
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [nouveauMotDePasse, setNouveauMotDePasse] = useState("")
    const [confirmerMotDePasse, setConfirmerMotDePasse] = useState("")

    const [message, setMessage] = useState("")
    const [erreur, setErreur] = useState("")
    const [chargement, setChargement] = useState(false)

    const reinitialiserMotDePasse = async (e) => {

        e.preventDefault();

        setErreur("");
        setMessage("");

        // Vérifier les champs
        if (!nouveauMotDePasse || !confirmerMotDePasse) {
            setErreur("Veuillez remplir tous les champs.");
            return;
        }

        // Vérifier la longueur
        if (nouveauMotDePasse.length < 8) {
            setErreur("Le mot de passe doit contenir au moins 8 caractères.");
            return;
        }

        // Vérifier la confirmation
        if (nouveauMotDePasse !== confirmerMotDePasse) {
            setErreur("Les deux mots de passe ne correspondent pas.");
            return;
        }

        // Vérifier le token
        if (!token) {
            setErreur("Le lien de réinitialisation est invalide.");
            return;
        }

        setChargement(true);

        try {

            const donnees = { token, nouveauMotDePasse };

            const response = await axios.post(
                "http://localhost:8080/api/passWord-reinitialiser",
                donnees
            );

            setMessage(response.data.message);

            setNouveauMotDePasse("");
            setConfirmerMotDePasse("");

            // Redirection après quelques secondes
            setTimeout(() => { navigate("/login"); }, 3000);

        } catch (error) {

            setErreur( error.response?.data?.message || "Une erreur est survenue lors de la réinitialisation." );

        } finally {
            setChargement(false);
        }
    };

     // Si le token est absent
    if (!token) {
        return (
            <div className="reinitialisation-container">
                <h2>Lien invalide</h2>
                <p>Le lien de réinitialisation est absent ou invalide.</p>
            </div>
        );
    }

    return(
      <div className="reinitialisation-container">
        <div className="reinitialisation-card">

        <h2>Réinitialiser mon mot de passe</h2>
        <p> Saisissez votre nouveau mot de passe</p>
        <form onSubmit={reinitialiserMotDePasse}>
            <div className="reinitialisation-groupe">
                 <input
                    type="password"
                    value={nouveauMotDePasse}
                    placeholder="Nouveau mot de passe"
                    onChange={(e) => setNouveauMotDePasse(e.target.value)}
                    required
                    />
              
            </div>
            <div className="reinitialisation-groupe">
                <input
                    type="password"
                    value={confirmerMotDePasse}
                    placeholder="Confirmer le mot de passe"
                    onChange={(e) => setConfirmerMotDePasse(e.target.value)}
                    required
                    />
            </div>

            {erreur && <p reinitialisation-erreur> {erreur} </p>}
        {message && <p reinitialisation-message> {message} </p>}
        <button type="submit" disabled={chargement}>
            {chargement ? "Réinitialisation..." : "Réinitialiser"}
        </button>

        </form>
         </div>             
      </div>  
    )
} 

export default ReinitialisePassWord