const express = require("express");
const router = express.Router();

const passport = require('passport');
const LocalStrategy = require('passport-local');
const crypto = require('crypto');
const db = require('../../db');
const {usersTable} = require("../../db/schema");
const {eq} = require("drizzle-orm");

// on configure passport.js pour utiliser une connexion avec email et mot de passe
passport.use(
    // local strategy correspond a la configuration d'une stratégie d'authentification
    // pour passport. prend deux paramètres: les options et la fonction de vérification
    // on choisit nous ici, une authentification via username + password (ca aurait pu être google,
    // facebook, microsoft etc.)
    new LocalStrategy(
        // le champ mail du formulaire remplace le champ username par défaut
        { usernameField: "email" },

        // executée lors d'une tentative de connexion
        async function verify(email, password, cb) {
            let user;

            try {
                // on cherche l'utilisateur depuis la bdd (ca explique la fonction asynchrone)
                // utilise la destructuration pour eviter une variable temporaire
                [user] = await db.select()
                    .from(usersTable)
                    .where(eq(usersTable.email, email))
            } catch (err) {
                return cb(err);
            }

            // pas de user trouvé donc on apelle la fonction callback
            // qui permet de notifier passport que l'authentification a
            // échouée. Les paramètres de callback sont (erreur, user)
            // false signifie simplement que le user en question existe pas
            if (!user) {
                return cb(null, false);
            }

            // On récupère le sel (morceau aléatoire pour ne pas qu'un dictionnaire de hashage
            // puisse trouver notre mdp et le hash du mot de passe enregistré
            // destructuration ici aussi pour récupérer chaque partie de la string
            const [algo, salt, storedHash] = user.passwordHash.split("$");

            // On recalcule le hash du mot de passe envoyé depuis le formulaire
            // en utilisant le même salt que celui enregistré lors de l'inscription.
            // On utilise scrypt pour obtenir un nouveau hash de 64 octets.
            crypto.scrypt(password, Buffer.from(salt, "hex"), 64, (err, hash) => {
                // erreur pdt le chifrrement donc on transmet à passport
                if (err) return cb(err);

                // On compare le nouveau hash avec celui enregistré en bdd
                // timingSafeEqual permet une comparaison à temps constant.
                // Si les deux hash sont différents, le mot de passe entré est incorrect.
                if (!crypto.timingSafeEqual(Buffer.from(storedHash, "hex"), hash)) {
                    // aucune erreur mais authentification incorrecte
                    return cb(null, false);
                }

                // email et mdp correcte, on renvoie les infos de l'utilisateurs
                // et aucune erreurs
                return cb(null, {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                });
            });
        },
    ),
);

router.get("/sign-in", (req, res) => {
    res.render("auth/signIn");
});

router.post('/sign-in', passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/auth/sign-in'
}));

// définit les informations de l'utilisateur à enregistrer dans la session
passport.serializeUser(function(user, cb) {
    process.nextTick(function() {
        // On enregistre uniquement l'id et le username de l'utilisateur
        cb(null, { id: user.id, username: user.username });
    });
});

// Récupère les informations de l'utilisateur depuis la session
passport.deserializeUser(function(user, cb) {
    process.nextTick(function() {
        return cb(null, user);
    });
});

module.exports = router;