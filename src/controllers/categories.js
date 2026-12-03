const express = require("express");
const db = require("../../db");
const { eq } = require("drizzle-orm");
const {categoriesTable, dishesTable, dishCategoriesTable} = require("../../db/schema");
const router = express.Router();

router.get("/", async (req, res) => {
    const categories = await db.select().from(categoriesTable);

    res.render("categories/categories", {
    categories,
    });
})

router.get("/:category", async (req, res) => {
    const category = req.params.category

    const categoryType = await db.select({name : dishesTable.name, id : dishesTable.id})
    .from(dishesTable)
    .innerJoin(dishCategoriesTable, eq(dishesTable.id, dishCategoriesTable.dishId))
    .innerJoin(categoriesTable, eq(dishCategoriesTable.categoryId, categoriesTable.id))
    .where(eq(categoriesTable.name, category))

    res.render("categories/category", {
    category,
    categoryType,
    });
})

module.exports = router;