const express = require("express");
const {usersTable} = require("../../db/schema");
const db = require("../../db");
const hashPassword = require("../util/password");
const {eq} = require("drizzle-orm");
const router = express.Router();

const roles = ["admin", "user"]

router.get("/", async (req, res) => {
    const users =await db.select().from(usersTable);
    res.render("users/list", {
        "users": users
    })
})

router.get("/add", async (req, res) => {
    res.render("users/addUser")
})

router.post("/add", async (req, res) =>{
    const { name , email, password, role} = req.body;

    console.log(req.body);
    console.log(name, email, password, role);

    if (password.length > 2 || password[0] !== password[1] || !roles.includes(role)) {
        res.send().status(400).render("users/addUser", {
            "error": "Votre requête est invalide. Rééssayez!"
        })
    }

    await db.insert(usersTable).values({
        name: name,
        email: email,
        passwordHash: hashPassword(password[0]),
        role: role
    })

    res.redirect("/users");
})

router.post("/:id/delete", async (req, res) => {
    const userId = req.params.id;

    if (!userId || isNaN(userId)) {
        res.redirect("/users");
        return;
    }

    await db.delete(usersTable).where(eq(usersTable.id, userId))
    res.redirect("/users");
});

module.exports = router;