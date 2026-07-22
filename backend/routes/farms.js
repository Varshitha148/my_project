const express = require("express");
const db = require("../db");

const router = express.Router();


// 🟢 GET ALL FARMS
app.get("/farms", (req, res) => {

    const owner_id = req.query.owner_id;

    let sql = "SELECT * FROM farms";
    let values = [];

    if (owner_id) {
        sql += " WHERE owner_id = ?";
        values.push(owner_id);
    }

    db.query(sql, values, (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: "Database Error" });
        }

        res.json(results);
    });

});

// 🟢 ADD FARM
router.post("/", (req, res) => {
    const { farm_name, location, owner_id } = req.body;

    const sql = "INSERT INTO farms (farm_name, location, owner_id) VALUES (?, ?, ?)";

    db.query(sql, [farm_name, location, owner_id], (err) => {
        if (err) {
            console.log(err);
            return res.status(500).send("Error adding farm");
        }
        res.json({ message: "Farm added successfully" });
    });
});
// 🟢 DELETE FARM (👉 THIS IS WHERE YOU ADD)
router.delete("/:id", (req, res) => {
    const id = req.params.id;

    console.log("DELETE  HIT ID:", id);

    db.query("DELETE FROM farms WHERE id = ?", [id], (err, result) => {
        if (err)
            {
                console.log(err);
            return res.status(500).send(err);
        }
        console.log("DELETE RESULT:",result);

        res.json({ message: "Farm Deleted", result });
    });
});
function checkTemperatureAndAlert(farm) {

    if (farm.temperature >= 35) {
        console.log("🔥 HIGH TEMP ALERT for farm:", farm.farm_name);

        // HERE we will send SMS later
    }

    if (farm.temperature <= 20) {
        console.log("❄️ LOW TEMP ALERT for farm:", farm.farm_name);
    }
}
module.exports = router;