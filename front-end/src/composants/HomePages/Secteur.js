import React, { useState, useEffect } from "react";
import axios from "axios";
import {Link} from "react-router-dom"
import "../../styles/secteur.css"
import { LuHeart } from "react-icons/lu";
import {Monitor, Stethoscope, User} from "lucide-react"


function Secteur() {
    const [favoris, setFavoris] = useState([])
    const [secteurs, setSecteurs] = useState([])
    const [secteurOuvert, setSecteurOuvert] = useState(null)
    const [metiers, setMetier] = useState([])
    const [chargement, setChargement] = useState(true)
    const [erreur, setErreur] = useState("")

    const [message, setMessage] = useState("")
    const [chargerFavoris, setChargerFavoris] = useState(false)
    const [idUtilisateur, setIdUtilisateur] = useState("")
    const [idMetier, setIdMetier] = useState("")
    const [idSecteur, setIdSecteur] = useState("")
    const [idEtablissement, setIdEtablissement] = useState("")

//CREATION DES FAVORIS
const donneesFavoris = {idSecteur, idMetier, idEtablissement}
const CreerFavoris = async (donneesFavoris) =>{
        setChargement(true)
        setErreur("")
        try {
            const token = localStorage.getItem("token")
            console.log("recupere token;", token);
            if (!token) {
                alert("Veuillez vous connecter pour ajouter un favori.")
                return
            }
            console.log("Token présent :", !!localStorage.getItem("token"));
            const response = await axios.post(`http://localhost:8080/api/newFavori`,
                {
                    idSecteur: donneesFavoris.idSecteur ?? null,
                    idMetier: donneesFavoris.idMetier ?? null,
                    idEtablissement: donneesFavoris.idEtablissement ?? null
                },
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
           const nouveauFavori = response.data.favori;

            setFavoris((anciensFavoris) => [
                ...anciensFavoris,
                nouveauFavori
            ]);
            console.log("Favori ajouté :", response.data.favori);
           // setMessage("Ajouté aux favoris !");
             
        } catch (error) {
            setErreur("Erreur : Favori non ajouter")
             console.log("Statut :", error.response?.status);
    console.log("Réponse du serveur :", error.response?.data);
        } finally{
            setChargement(false)
        }
    }

    //SUPPESSION DES FAVORIS
    const supprimerFavoris = async (idFavori) =>{
           setChargement(true)
           setErreur("")
           try {
               const token = localStorage.getItem("token")
               const response = await axios.delete(`http://localhost:8080/api/delete-favori/${idFavori}`,
                   {
                       data: {
                           idSecteur: favoris.idSecteur,
                           idMetier: favoris.idMetier,
                           idEtablissement: favoris.idEtablissement
                       },
                       headers:{
                           Authorization: `Bearer ${token}`
                       }
                   }
               )
               if (response.status === 200) {
            setFavoris((anciensFavoris) =>
                anciensFavoris.filter(
                    (favori) =>
                        Number(favori.idFavori) !== Number(idFavori)
                )
            )};

           } catch (error) {
               setErreur("Erreur : Favori non supprimer")
           } finally{
               setChargement(false)
           }
       }
    //POUR LES SECTEURS
    const estFavoriSecteur = (idSecteur) =>{
         return Array.isArray(favoris) && favoris.some(
            (favori) => Number(favori.idSecteur) === Number(idSecteur)
        )
        console.log("Liste des favoris :", favoris);

    }
    const gererFavoriSecteur = (secteur) =>{
         const token = localStorage.getItem("token");

        if (!token) {
            alert("Veuillez vous connecter pour ajouter un favori.");
            return;
        }
         const favoriExistant = Array.isArray(favoris) ? favoris.find(
            (favori) => Number(favori.idSecteur) === Number(secteur.idSecteur)
        ) : undefined
        if (favoriExistant) {
            supprimerFavoris(favoriExistant.idFavori)
        } else {
             CreerFavoris({
                idSecteur: secteur.idSecteur
            })
        }
    }

    //POUR LES METIERS
    const estFavoriMetier = (idMetier) =>{
        return Array.isArray(favoris) && favoris.some(
            (favori) => Number(favori.idMetier) === Number(idMetier)
        )
    }
    const gererFavoriMetier = (metier) =>{
         const token = localStorage.getItem("token");

        if (!token) {
            alert("Veuillez vous connecter pour ajouter un favori.");
            return;
        }
        const favoriExistant = favoris.find(
            (favori) => Number(favori.idMetier) === Number(metier.idMetier)
        )
        if (favoriExistant) {
            supprimerFavoris(favoriExistant.idFavori)
        } else {
             CreerFavoris({
                idMetier: metier.idMetier
            })
        }
    }

useEffect(() =>{
    const recupereSecteur = async () =>{
        setChargement(true)
        setErreur("")
        try {

            const [responseSecteur, responseMetier, responseFavoris] = await Promise.all([
                 axios.get(`http://localhost:8080/api/Secteurs` ),
                 axios.get(`http://localhost:8080/api/Metiers` )
            ])
            // Enregistrer les données dans les states
            setSecteurs(responseSecteur.data.secteur || []);
            setMetier(responseMetier.data.metier || []);

            const token = localStorage.getItem("token");
            if (token) {
                try {
                    const responseFavoris = await axios.get(
                        "http://localhost:8080/api/Favoris",
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    setFavoris(
                        Array.isArray(responseFavoris.data.allFavori)
                            ? responseFavoris.data.allFavori
                            : []
                    );

                } catch (error) {
                    console.error("Erreur de récupération des favoris :", error);
                    setFavoris([]);
                }
            } else {
                // Visiteur non connecté
                setFavoris([]);
            }

        } catch (error) {
            console.error(error);
            setErreur("Erreur: Impossible d'afficher tout les secteurs")            
        }
        finally{
            setChargement(false)
        }
    }
    recupereSecteur()
}, [])

const obtenirIcone = (nomSecteur) =>{
    switch (nomSecteur.toLowerCase()) {
        case "Informatique":
            return <Monitor size={30} color="#0891B2" />
        case "Santé":
            return <Stethoscope size={30} color="#DB2777" />;
    
        default:
            break;
    }
}


console.log("Secteurs dans le state :", secteurs);
console.log("Métiers dans le state :", metiers);
console.log("Chargement :", chargement);
console.log("Erreur :", erreur);
    return(
        <div className=" secteur-page">
            <h3> Secteurs</h3>
           { chargement ? (
            <p> Chargement des Secteurs </p>
           ) : erreur ? (
            <p> {erreur} </p>
           ) : message ? (
            <div className="message-succes">
                {message}
            </div>
            ) : secteurs.length === 0 ? (
            <p>Aucun Secteur disponible pour le moment</p>
           ) : (
              
            <div className="secteur-container"> 
                { secteurs.map((secteur) =>{
                    const metierDuSecteur = metiers.filter(
                        (metier) => Number(metier.idSecteur) === Number(secteur.idSecteur)
                )
                
                const estOuvert = secteurOuvert === secteur.idSecteur

            return(
            <div className="secteur-card" key={secteur.idSecteur} >

                {/* information du secteur */}
            <div className="secteur-entete"
                onClick={() => 
                    setSecteurOuvert(estOuvert ? null : secteur.idSecteur)
                }
            > 
                 <div className="secteur-icone">
                   {obtenirIcone(secteur.nom)}
                </div>   
                <div className="secteur-content">
                    <h2> {secteur.nom} </h2>
                    <p> {secteur.description} </p>
                    <span> 
                        {metierDuSecteur.length}
                        {metierDuSecteur.length > 1 ? " métiers" : " métier"}
                    </span>
                </div>

                {/* gestion du favori */}
                <div className="secteur-favori">
                    <button
                    type="button"
                    className={`button-favori ${estFavoriSecteur(secteur.idSecteur) ? "Actif": ""}`}
                    onClick={(e) =>{
                        e.preventDefault()
                        e.stopPropagation() 
                        gererFavoriSecteur(secteur)
                    }}
                     >
                        < LuHeart size={25}
                         fill={estFavoriSecteur(secteur.idSecteur) ? "currentColor": "none"}
                        />
                    </button>
                </div>

                <span>
                    {estOuvert ? "▲" : "▼"}
                </span>
            </div>
            
            {/* information du metier */}
            {estOuvert && (
                <div className="secteur-liste-metier">
                    
                    {metierDuSecteur.length === 0 ?(
                        <p> Aucun métier associé pour le moment </p>
                    ) : (
                    metierDuSecteur.map((metier) => (
                    <Link to={`/Metier/${metier.idMetier}`}
                          key={metier.idMetier}
                          className="metier-lien"
                    >
                        <div className="metier-card">
                            <h2> {metier.nom} </h2>
                            <p> {metier.description} </p>
                        </div>
                        {/* gestion du favori */}
                    <div className="secteur-favori">
                        <button
                        type="button"
                        className={`button-favori ${estFavoriMetier(metier.idMetier) ? "Actif": ""}`}
                        onClick={(e) =>{
                            e.preventDefault()
                            e.stopPropagation() 
                            gererFavoriMetier(metier)
                        }} >
                            < LuHeart size={25}
                                fill={estFavoriMetier(metier.idMetier) ? "currentColor": "none"}
                            />
                        </button>
                    </div>       
                    </Link>  
                                
                     )
                    ) )
                    }
                </div>
            )}
            </div>      
                )
                    } )}
            </div>

           ) }
        </div>
    )
}

export default Secteur;