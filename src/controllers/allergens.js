const express = require("express");
const db = require("../../db");
const {allergensTable, dishAllergensTable, dishesTable} = require("../../db/schema");
const router = express.Router();
const { eq , asc } = require("drizzle-orm");

router.get("/",async (req, res) => {

    const allergens = await db.select().from(allergensTable).orderBy(asc(allergensTable.name));
    res.render("allergens/allergens", {
        allergens,
    });
})

router.get("/:id", async (req, res, next) => {
    try{
        const allergenId = Number(req.params.id);

        if (!Number.isSafeInteger(allergenId) || allergenId < 0) {
            return next({status: 400, message: "ID d'allergène invalide !"})
        }

        const [allergen] = await db.select()
            .from(allergensTable)
            .where(eq(allergensTable.id, allergenId))
            .orderBy(asc(allergensTable.name));

        const dishes = await db.select({id: dishesTable.id, name: dishesTable.name,})
            .from(dishAllergensTable)
            .innerJoin(dishesTable, eq(dishAllergensTable.dishId, dishesTable.id))
            .where(eq(dishAllergensTable.allergenId, allergenId))
            .orderBy(asc(dishesTable.name));

        if (!allergen){
            return next({status: 404, message: "Allergène introuvable !"})
        }

        res.render("allergens/allergenDetail", {
            allergen: allergen,
            dishes: dishes,
        })
    }
    catch (err){
        next(err)
    }
});

module.exports = router;