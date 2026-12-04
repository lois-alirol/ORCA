const express = require("express");
const db = require("../../db");
const { eq, asc } = require("drizzle-orm");
const {categoriesTable, dishesTable, dishCategoriesTable} = require("../../db/schema");
const router = express.Router();

router.get("/", async (req, res) => {
    const categories = await db.select().from(categoriesTable);

    res.render("categories/categories", {
        categories,
    });
})

router.get("/edit/:id", async (req, res) =>{
    const id = Number(req.params.id);

    const [category] = await db.select()
        .from(categoriesTable)
        .where(eq(categoriesTable.id, id));

    res.render("categories/categoryEdit", {
        category: category
    })
})

router.post("/edit/:id", async (req, res) => {
    const { name, description } = req.body;
    const category = Number(req.params.id)

    await db.update(categoriesTable).set({
        name,
        description,
    }).where(eq(categoriesTable.id, category))

    res.redirect("/categories");
});

router.get("/add", (req, res) =>{
    res.render("categories/categoryAdd")
})

router.post("/add", async (req, res) => {
    const { name, description } = req.body;

    await db.insert(categoriesTable).values({
        name,
        description,
    });

    res.redirect("/categories");
});

router.get("/:id", async (req, res) => {
    const category = Number(req.params.id)

    const [categoryType] = await db.select()
        .from(categoriesTable)
        .leftJoin(dishCategoriesTable, eq(categoriesTable.id, dishCategoriesTable.categoryId))
        .leftJoin(dishesTable, eq(dishCategoriesTable.dishId, dishesTable.id))
        .where(eq(categoriesTable.id, category));

    res.render("categories/category", {
        categoryType,
    });
})

module.exports = router;