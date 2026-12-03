const express = require("express");
const db = require("../../db");
const {allergensTable, dishAllergensTable, dishesTable} = require("../../db/schema");
const router = express.Router();
const { eq } = require("drizzle-orm");

router.get("/",async (req, res) => {

    const allergens = await db.select().from(allergensTable);
    res.render("allergens/allergens", {
        allergens,
    });
})

router.get("/:id", async (req, res) => {
    const allergenId = Number(req.params.id);

    //console.log(allergenId);//SUPPR

    if (!Number.isSafeInteger(allergenId) || allergenId < 0) {
        return res.sendStatus(400);
    }

    const [allergen] = await db.select()
        .from(allergensTable)
        .innerJoin(dishAllergensTable, eq(allergensTable.id, dishAllergensTable.allergenId))
        .innerJoin(dishesTable, eq(dishAllergensTable.allergenId, dishesTable.id))
        .where(eq(allergensTable.id, allergenId))

    console.log(allergen);

    res.render("allergens/allergenDetail", {
        allergen: allergen.allergens,
        dishes: allergen.dishes,
    })
    
});

module.exports = router;