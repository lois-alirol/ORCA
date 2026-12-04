const express = require("express");
const db = require("../db");

const app = express();
const PORT = process.env.APP_PORT || 3008;

const hbs = require("hbs");
const passport = require('passport');
const path = require('path');

const session = require("express-session");
const isAuthenticated = require("./middlewares/auth");
const error = require("./middlewares/error")

const {dishesTable, menusTable} = require("../db/schema");
const {eq, asc} = require("drizzle-orm");
const SQLiteStore = require('connect-sqlite3')(session);

app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));
hbs.registerPartials(path.join(__dirname, "views", "partials"));

// middleware pour que express puisse récuperer les body des requêtes
// de type post
app.use(express.urlencoded({ extended: true }));
// middleware pour exposer les fichiers statiques
app.use(express.static("public"));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new SQLiteStore({ db: 'sessions.db', dir: path.join(__dirname, "..", "db") })
}));


app.use(passport.authenticate('session'));

// le deuxieme argument des fonctions app.<method> est un middleware spécifique
// a cette route (donc les requêtes avec comme deuxieme arg "isAuthenticated" vont
// toutes passer par la fonction qui va verifier si l'utilisateur est connecté,
// sinon il va être renvoyé a la page de connexion
app.get("/", isAuthenticated, async (req, res) => {
    const dishes = await db.select()
        .from(dishesTable)
        .where(eq(dishesTable.showcased, true))
        .orderBy(asc(dishesTable.name))

    const menus = await db.select()
        .from(menusTable)
        .where(eq(menusTable.showcased, true))
        .orderBy(asc(menusTable.name))

    res.render("index", {
        dishes: dishes,
        menus: menus
    });
})

app.use("/auth", require("./controllers/auth"));
app.use("/users", isAuthenticated, require("./controllers/users"));
app.use("/dishes",isAuthenticated, require("./controllers/dishes"));
app.use("/menus",isAuthenticated, require("./controllers/menus"));
app.use("/categories",isAuthenticated, require("./controllers/categories"));
app.use("/allergens",isAuthenticated, require("./controllers/allergens"));

app.use(error)

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server started on port ${PORT}`);
})