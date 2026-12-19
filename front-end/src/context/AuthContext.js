import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        const utilisateur = localStorage.getItem("user");
        return utilisateur ? JSON.parse(utilisateur) : null;
    });

    const connexion = (utilisateur) => {
        setUser(utilisateur);
    };

    const deconnexion = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            connexion,
            deconnexion
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);