const express = require("express");
const db = require("../../db");
const { eq } = require("drizzle-orm");
const {menusTable, menuDishesTable, dishesTable} = require("../../db/schema");
const router = express.Router();

router.get("/",async (req, res) => {

    const menus = await db.select().from(menusTable);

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
    const { name, description, createdAt } = req.body;

    const dishIds = Array.isArray(req.body.dishIds)
        ? req.body.dishIds
        : req.body.dishIds
            ? [req.body.dishIds]
            : [];

    const [menu] = await db.insert(menusTable).values({
        name,
        description,
        createdAt,
    }).returning({ id: menusTable.id });

    const associations = [...new Set(dishIds
        .map(Number)
        .filter((dishId) => Number.isInteger(dishId)))]
        .map((dishId) => ({
            menuId: menu.id,
            dishId,
        }));

    if (associations.length > 0) {
        await db.insert(menuDishesTable).values(associations);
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

    const result = await db.select()
    .from(menusTable)
    .where(eq(menusTable.id, id));

    menu = result[0];

    res.render("menus/menuEdit", {
        menu,
    });

});
module.exports = router;