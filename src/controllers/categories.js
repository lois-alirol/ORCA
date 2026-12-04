const express = require("express");
const db = require("../../db");
const { eq, asc } = require("drizzle-orm");
const {categoriesTable, dishesTable, dishCategoriesTable} = require("../../db/schema");
const { aliasedTableColumn } = require("drizzle-orm");
const router = express.Router();

router.get("/", async (req, res, next) => {
    try{
        const categories = await db.select().from(categoriesTable);

        res.render("categories/categories", {
            categories,
        });
    }
    catch{
        next(err)
    }
})

router.get("/edit/:id", async (req, res, next) =>{
    try{
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 0) {
            return next({status: 400, message: "ID de catégorie invalide !"});
        }

        const [category] = await db.select()
            .from(categoriesTable)
            .where(eq(categoriesTable.id, id));

        if (!category) {
            return next({status: 404, message: "Catégorie introuvable !"});
        }

        res.render("categories/categoryEdit", {
            category: category
        })
    }
    catch (err){
        next(err)
    }
})

router.post("/edit/:id", async (req, res, next) => {
    try{
        const { name, description } = req.body;
        const category = Number(req.params.id)

        if (!Number.isSafeInteger(category) || category < 0) {
            return next({status: 400, message: "ID de catégorie invalide !"});
        }

        //Vérif. que la catégorie existe dans la BDD avant de la modifier
        const [existingCategory] = await db.select()
            .from(categoriesTable)
            .where(eq(categoriesTable.id, category));

        if (!existingCategory) {
            return next({status: 404, message: "Catégorie introuvable !"});
        }

        await db.update(categoriesTable).set({
            name,
            description,
        }).where(eq(categoriesTable.id, category))

        res.redirect("/categories");
    }
    catch(err){
        next(err)
    }
});

router.get("/add", (req, res) =>{
    res.render("categories/categoryAdd")
})

router.post("/add", async (req, res, next) => {
    try {
        const { name, description } = req.body;

        await db.insert(categoriesTable).values({
            name,
            description,
        });

        res.redirect("/categories");
    }
    catch (err) {
        next(err);
    }
});

router.get("/:id", async (req, res, next) => {
    try {
        const categoryId = Number(req.params.id);

        if (!Number.isSafeInteger(categoryId) || categoryId < 0) {
            return next({ status: 400, message: "ID de catégorie invalide !" });
        }

        const [category] = await db.select()
            .from(categoriesTable)
            .where(eq(categoriesTable.id, categoryId));

        if (!category) {
            return next({ status: 404, message: "Catégorie introuvable !" });
        }

        const dishes = await db.select({
                id: dishesTable.id,
                name: dishesTable.name,
                description: dishesTable.description,
            })
            .from(dishesTable)
            .innerJoin(dishCategoriesTable, eq(dishesTable.id, dishCategoriesTable.dishId))
            .where(eq(dishCategoriesTable.categoryId, categoryId));

        res.render("categories/category", { category, dishes });
    }
    catch (err) {
        next(err);
    }
});


module.exports = router;