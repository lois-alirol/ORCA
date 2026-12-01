const express = require("express");
const db = require("../../db");
const { eq } = require("drizzle-orm");
const {categoriesTable} = require("../../db/schema");
const router = express.Router();

router.get("/", async (req, res) => {
    const categories = await db.select().from(categoriesTable);
    res.render("categories/categories", {
    categories,
    });
})

module.exports = router;