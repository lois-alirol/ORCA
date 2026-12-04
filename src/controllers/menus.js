const express = require("express");
const db = require("../../db");
const { eq, asc } = require("drizzle-orm");
const { menusTable, menuDishesTable, dishesTable } = require("../../db/schema");
const router = express.Router();

router.get("/", async (req, res) => {

    const menus = await db.select().from(menusTable).orderBy(asc(menusTable.name));

    res.render("menus/menus", {
        menus
    });

});

router.get("/add", async (req, res) => {
    const dishes = await db.select().from(dishesTable);

    res.render("menus/menuAdd", {
        dishes,
    });
});

router.post("/add", async (req, res) => {
    const { name, description, createdAt, showcased } = req.body;

    const dishIds = Array.isArray(req.body.dishIds)
        ? req.body.dishIds
        : req.body.dishIds
            ? [req.body.dishIds]
            : [];

    const insertedMenus = await db.insert(menusTable).values({
        name,
        description,
        createdAt,
        showcased: showcased === "true",
    }).returning();

    const menuId = insertedMenus[0].id;

    for (const dishId of dishIds) {
        await db.insert(menuDishesTable).values({
            menuId,
            dishId: Number(dishId),
        });
    }

    res.redirect("/menus");
});

router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 0) {
        return res.sendStatus(400);
    }

    const [menu] = await db.select()
        .from(menusTable)
        .where(eq(menusTable.id, id));
    if (!menu) {
        return res.sendStatus(404);
    }

    const dishes = await db.select()
        .from(menuDishesTable)
        .innerJoin(
            dishesTable,
            eq(menuDishesTable.dishId, dishesTable.id)
        )
        .where(eq(menuDishesTable.menuId, id));

    res.render("menus/menuDetails", {
        menu,
        dishes,
    });
});

router.post("/delete/:id", async (req, res) => {
    const id = Number(req.params.id);

    await db.delete(menusTable).where(eq(menusTable.id, id));

    res.redirect("/menus");
});

router.get("/edit/:id", async (req, res) => {
    const id = Number(req.params.id)

    const [menu] = await db.select()
    .from(menusTable)
    .where(eq(menusTable.id, id));

    const allDishes = await db.select()
        .from(dishesTable);

    const selectDishes = await db.select()
        .from(menuDishesTable)
        .where(eq(menuDishesTable.menuId, id));

    //Ajoute une propriété checked à chaque plat
    const dishes = allDishes.map(dish => ({
        ...dish,
        checked: selectDishes.some(
            selected => selected.dishId === dish.id
        )
    }));

    res.render("menus/menuEdit", {
        menu,
        dishes
    });
});

router.post("/edit/:id", async (req, res) => {
    const id = Number(req.params.id);

    const { name, description, showcased } = req.body;

    const dishIds = Array.isArray(req.body.dishIds)
        ? req.body.dishIds
        : req.body.dishIds
            ? [req.body.dishIds]
            : [];

    //Convertir en nombres 
    const uniqueDishIds = dishIds.map(Number);

    await db.transaction(async (tx) => {

        //Modifie les informations du menu
        await tx.update(menusTable)
            .set({
                name,
                description,
                showcased : showcased === "true",
            })
            .where(eq(menusTable.id, id));

        //Supprime les anciennes associations
        await tx.delete(menuDishesTable)
            .where(eq(menuDishesTable.menuId, id));

        //Ajoute les nouvelles associations
        if (uniqueDishIds.length > 0) {
            await tx.insert(menuDishesTable).values(
                uniqueDishIds.map(dishId => ({
                    menuId: id,
                    dishId
                }))
            );
        }
    });

    res.redirect("/menus");
});

module.exports = router;