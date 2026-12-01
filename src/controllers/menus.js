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

router.get("/details/:id",async(req,res) => {
    const id = Number(req.params.id);

    const menu = await db.select()
        .from(menusTable)
        .where(eq(menusTable.id, id));


    const dishes = await db.select()
        .from(menuDishesTable)
        .innerJoin(
            dishesTable,
            eq(menuDishesTable.dishId, dishesTable.id)
        )
        .where(eq(menuDishesTable.menuId, id));


    res.render("menus/menuDetails",{
        menu: menu[0],
        dishes
    });

});

router.post("/delete/:id", async (req, res) => {
    const id = Number(req.params.id);

    await db.delete(menusTable).where(eq(menusTable.id, id));

    res.redirect("/menus");
});

module.exports = router;