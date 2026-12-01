const express = require("express");
const db = require("../../db");
const {allergensTable} = require("../../db/schema");
const router = express.Router();

router.get("/",async (req, res) => {

    const allergens = await db.select().from(allergensTable);
    res.render("Allergens/allergens", {
        allergens,
    });
})

module.exports = router;