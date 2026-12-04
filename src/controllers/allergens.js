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

    if (!Number.isSafeInteger(allergenId) || allergenId < 0) {
        return res.sendStatus(400);
    }

    const [allergen] = await db.select()
        .from(allergensTable)
        .where(eq(allergensTable.id, allergenId));

    const dishes = await db.select({id: dishesTable.id, name: dishesTable.name,})
        .from(dishAllergensTable)
        .innerJoin(dishesTable, eq(dishAllergensTable.dishId, dishesTable.id))
        .where(eq(dishAllergensTable.allergenId, allergenId));

    res.render("allergens/allergenDetail", {
        allergen: allergen,
        dishes: dishes,
    })
    
    console.log(allergen, dishes)
});

module.exports = router;