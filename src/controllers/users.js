const express = require("express");
const {usersTable} = require("../../db/schema");
const db = require("../../db");
const hashPassword = require("../util/password");
const {eq, asc} = require("drizzle-orm");
const router = express.Router();

const roles = ["admin", "user"]

router.get("/", async (req, res, next) => {
    try {
        const users = await db.select().from(usersTable).orderBy(asc(usersTable.name));
        res.render("users/list", {
            "users": users
        });
    }
    catch (err) {
        next(err);
    }
});

router.get("/add", async (req, res) => {
    res.render("users/addUser")
})

router.post("/add", async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        console.log(req.body);
        console.log(name, email, password, role);

        if (password.length > 2 || password[0] !== password[1] || !roles.includes(role)) {
            return res.status(400).render("users/addUser", {
                "error": "Votre requête est invalide. Rééssayez!"
            });
        }

        await db.insert(usersTable).values({
            name: name,
            email: email,
            passwordHash: hashPassword(password[0]),
            role: role
        });

        res.redirect("/users");
    }
    catch (err) {
        next(err);
    }
});

router.post("/:id/delete", async (req, res, next) => {
    try {
        const userId = Number(req.params.id);

        if (!Number.isSafeInteger(userId) || userId < 0) {
            return next({ status: 400, message: "ID utilisateur invalide !" });
        }

        //Vérif. que l'utilisateur existe dans la BDD avant de le modifier
        const [user] = await db.select()
            .from(usersTable)
            .where(eq(usersTable.id, userId));

        if (!user) {
            return next({ status: 404, message: "Utilisateur introuvable !" });
        }

        await db.delete(usersTable).where(eq(usersTable.id, userId));
        res.redirect("/users");
    }
    catch (err) {
        next(err);
    }
});

module.exports = router;