const express = require("express");
const db = require("../../db");
const { eq, asc } = require("drizzle-orm");
const { menusTable, menuDishesTable, dishesTable } = require("../../db/schema");
const router = express.Router();

router.get("/", async (req, res, next) => {
    try {
        const menus = await db.select().from(menusTable).orderBy(asc(menusTable.name));

        res.render("menus/menus", {
            menus
        });
    }
    catch (err) {
        next(err);
    }
});

router.get("/add", async (req, res, next) => {
    try {
        const dishes = await db.select().from(dishesTable).orderBy(asc(dishesTable.name));

        res.render("menus/menuAdd", {
            dishes,
        });
    }
    catch (err) {
        next(err);
    }
});

router.post("/add", async (req, res, next) => {
    try {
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
    }
    catch (err) {
        next(err);
    }
});

router.get("/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 0) {
            return next({ status: 400, message: "ID du menu invalide !" });
        }

        const [menu] = await db.select()
            .from(menusTable)
            .where(eq(menusTable.id, id));

        if (!menu) {
            return next({ status: 404, message: "Menu introuvable !" });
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
    }
    catch (err) {
        next(err);
    }
});

router.post("/delete/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 0) {
            return next({ status: 400, message: "ID du menu invalide !" });
        }

        //Vérif. que le menu existe dans la BDD avant de le supprimer
        const [menu] = await db.select()
            .from(menusTable)
            .where(eq(menusTable.id, id));

        if (!menu) {
            return next({ status: 404, message: "Menu introuvable !" });
        }

        await db.delete(menusTable).where(eq(menusTable.id, id));

        res.redirect("/menus");
    }
    catch (err) {
        next(err);
    }
});

router.get("/edit/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 0) {
            return next({ status: 400, message: "ID du menu invalide !" });
        }

        //Vérif. que le menu existe dans la BDD avant de le modifier
        const [menu] = await db.select()
            .from(menusTable)
            .where(eq(menusTable.id, id));

        if (!menu) {
            return next({ status: 404, message: "Menu introuvable !" });
        }

        const allDishes = await db.select()
            .from(dishesTable)
            .orderBy(asc(dishesTable.name))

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
    }
    catch (err) {
        next(err);
    }
});

router.post("/edit/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 0) {
            return next({ status: 400, message: "ID du menu invalide !" });
        }

        //Vérif. que le menu existe dans la BDD avant de le modifier
        const [menu] = await db.select()
            .from(menusTable)
            .where(eq(menusTable.id, id));

        if (!menu) {
            return next({ status: 404, message: "Menu introuvable !" });
        }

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
    }
    catch (err) {
        next(err);
    }
});

module.exports = router;