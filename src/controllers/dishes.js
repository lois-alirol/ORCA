const express = require("express");
const db = require("../../db");
const {dishesTable, usersTable} = require("../../db/schema");
const router = express.Router();

router.get("/",async (req, res) => {

    const dishes = await db.select().from(dishesTable);
    res.render("Dishes/dishes", {
        dishes,
    });
})

router.get("/add", async(req,res) => {
    res.render("Dishes/addDishes")
})

router.post("/add", async(req,res) => {
    const { name , description, price} = req.body;

    await db.insert(dishesTable).values({
        name: name,
        description: description,
        priceCents: price
    })

    res.redirect("/dishes");
});

module.exports = router;