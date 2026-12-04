const express = require("express");
const db = require("../../db");
const { eq, asc } = require("drizzle-orm");
const multer = require("multer");
const path = require("path");
const router = express.Router();

const { dishesTable, dishImagesTable, dishAllergensTable, allergensTable, categoriesTable, dishCategoriesTable } = require("../../db/schema");
const upload = multer({
    limits: {
        fileSize: 10000000 // 10MB files max
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed!"));
        }
    },
    dest: path.join(__dirname, "..", "..", "public", "uploads")
});

router.get("/", async (req, res) => {
    const dishes = await db.select().from(dishesTable)
    .orderBy(asc(dishesTable.name));

    const dishesImages = await db.select()
        .from(dishImagesTable)

    res.render("dishes/dishes", {
        dishes: dishes,
        dishesImages: dishesImages
    });
})

router.get("/add", async (req, res) => {

    const allergenes = await db.select().from(allergensTable);
    const categories = await db.select().from(categoriesTable);

    res.render("dishes/addDishes",
        {
            allergenes: allergenes,
            categories: categories
        }
    )
})

router.post("/add", async (req, res) => {
    const { name, description, price, showcased, categoryId } = req.body;
    const allergenIds = Array.isArray(req.body.allergenIds)
        ? req.body.allergenIds
        : req.body.allergenIds
            ? [req.body.allergenIds]
            : [];


    const insertedDishes = await db.insert(dishesTable).values({
        name: name,
        description: description,
        priceCents: price,
        showcased: showcased === "true"
    }).returning();

    const dishId = insertedDishes[0].id;

    if (categoryId) {
        await db.insert(dishCategoriesTable).values({
            dishId: Number(dishId),
            categoryId: Number(categoryId)
        });
    }

    for (const allergenId of allergenIds) {
        await db.insert(dishAllergensTable).values({
            dishId: Number(dishId),
            allergenId: Number(allergenId)
        });
    }

    res.redirect("/dishes");
});

router.get("/:id", async (req, res) => {
    const dishId = req.params.id;
    const dishData = await db.select()
        .from(dishesTable)
        .where(eq(dishesTable.id, dishId))

    const dishImagesRaw = await db.select()
    .from(dishImagesTable)
    .where(eq(dishImagesTable.dishId, dishId));

    //Rajoute /uploads devant le filepath des images
    const dishImages = dishImagesRaw.map(img => ({
    ...img,
    filePath: img.filePath.startsWith("/") ? img.filePath : "/uploads/" + img.filePath
    }));
    const dish = dishData[0];

    const allergenes = await db.select()
        .from(dishAllergensTable)
        .innerJoin(
            allergensTable,
            eq(dishAllergensTable.allergenId, allergensTable.id)
        )
        .where(eq(dishAllergensTable.dishId, dishId));

    const dishCategory = await db.select()
        .from(dishCategoriesTable)
        .innerJoin(categoriesTable, eq(dishCategoriesTable.categoryId, categoriesTable.id))
        .where(eq(dishCategoriesTable.dishId, dishId));

    const category = dishCategory.length > 0 ? dishCategory[0].categories : null;

    res.render("dishes/dishDetail", {
        dishId: dishId,
        dish: dish,
        dishImages: dishImages,
        allergenes: allergenes,
        category: category
    });
})

router.post("/:id/images/upload", upload.single("image"), async (req, res) => {
    const fileName = req.file?.filename ?? null;
    const dishId = req.params.id;

    if (!req.file || !fileName) {
        res.render("dishes/dishDetail", {
            dishId: dishId,
            error: "Le transfer de fichier a échoué. Réessayez plus tard!"
        });
        return;
    }

    const filePath = "/uploads/" + fileName;

    await db.insert(dishImagesTable).values({
        dishId: dishId,
        filePath: filePath
    });

    res.render("dishes/dishDetail", {
        dishId: dishId
    });
});

router.post("/delete/:id", async (req, res) => {
    const id = Number(req.params.id);

    await db.delete(dishesTable).where(eq(dishesTable.id, id));

    res.redirect("/dishes");
});

router.get("/edit/:id", async (req, res) => {
    const id = Number(req.params.id);

    const dish = await db.select().from(dishesTable).where(eq(dishesTable.id, id));

    const allAllergenes = await db.select().from(allergensTable);

    const dishAllergenes = await db.select()
        .from(dishAllergensTable)
        .innerJoin(
            allergensTable,
            eq(dishAllergensTable.allergenId, allergensTable.id)
        )
        .where(eq(dishAllergensTable.dishId, id));

    const dishAllergenIds = dishAllergenes.map(da => da.allergens.id);

    const allergenesAvecCoche = allAllergenes.map(function (a) {
        return {
            id: a.id,
            name: a.name,
            checked: dishAllergenIds.includes(a.id)
        };
    });

    const allCategories = await db.select().from(categoriesTable);

    const dishCategory = await db.select()
        .from(dishCategoriesTable)
        .where(eq(dishCategoriesTable.dishId, id));

    const currentCategoryId = dishCategory.length > 0 ? dishCategory[0].categoryId : null;

    const categoriesAvecSelection = allCategories.map(function (c) {
        return {
            id: c.id,
            name: c.name,
            selected: c.id === currentCategoryId
        };
    });

    res.render("dishes/editDishes", {
        dish: dish[0],
        allergenes: allergenesAvecCoche,
        categories: categoriesAvecSelection,
    });

});

router.post("/edit/:id", async (req, res) => {
    const id = Number(req.params.id);
    const { name, description, price, allergenIds, showcased, categoryId } = req.body;

    await db.update(dishesTable).set({
        name: name,
        description: description,
        priceCents: price,
        showcased: showcased === "true"
    }).where(eq(dishesTable.id, id));

    await db.delete(dishAllergensTable).where(eq(dishAllergensTable.dishId, id));

    if (allergenIds) {
        const ids = Array.isArray(allergenIds) ? allergenIds : [allergenIds];

        for (const allergenId of ids) {
            await db.insert(dishAllergensTable).values({
                dishId: id,
                allergenId: Number(allergenId)
            });
        }
    }

    await db.delete(dishCategoriesTable).where(eq(dishCategoriesTable.dishId, id));

    if (categoryId) {
        await db.insert(dishCategoriesTable).values({
            dishId: id,
            categoryId: Number(categoryId)
        });
    }

    res.redirect("/dishes");
});

module.exports = router;