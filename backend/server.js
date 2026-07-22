const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

console.log("🔥 SERVER FILE LOADED");

// ---------------- TEST ----------------
app.get("/test", (req, res) => {
    res.send("TEST OK 🚀");
});

// ---------------- LOGIN ----------------
app.post("/auth/login", (req, res) => {

    const { phone, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE phone=? AND password=?",
        [phone, password],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({ error: "DB error" });
            }

            if (result.length > 0) {
                res.json({
                    message: "Login Success",
                    user: result[0]
                });
            } else {
                res.json({
                    message: "Invalid"
                });
            }
        }
    );
});
// ---------------- MORTALITY PREDICTION ----------------
function predictMortality(data) {

    let risk = "LOW";

    if (
        data.temperature > 37 ||
        data.ammonia > 60 ||
        data.water_level < 20 ||
        data.feed_level < 20
    ) {
        risk = "HIGH";
    }
    else if (
        data.temperature > 34 ||
        data.ammonia > 40 ||
        data.water_level < 40 ||
        data.feed_level < 40
    ) {
        risk = "MEDIUM";
    }

    return risk;
}

function calculateHealth(data) {

    let score = 100;

    if (data.temperature > 35)
        score -= 20;

    if (data.ammonia > 50)
        score -= 25;

    if (data.water_level < 30)
        score -= 20;

    if (data.feed_level < 30)
        score -= 20;

    return Math.max(score, 0);
}
function getRecommendation(data) {

    let msg = [];

    if (data.temperature > 35)
        msg.push("High Temperature");

    if (data.water_level < 30)
        msg.push("Refill Water");

    if (data.feed_level < 30)
        msg.push("Refill Feed");

    if (data.ammonia > 50)
        msg.push("High Ammonia");

    return msg;
}
function calculateProfit(data) {

    const eggPrice = 6;      // ₹ per egg
    const feedCost = 250;    // daily feed cost

    const income =
        (data.egg_count || 0) * eggPrice;

    const profit =
        income - feedCost;

    return {
        income,
        feedCost,
        profit
    };
}

// ---------------- FARM STATUS ----------------
app.get("/farm-status", (req, res) => {

    db.query(
        "SELECT * FROM farm_status LIMIT 1",
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    error: "DB error"
                });
            }

            let data = result[0];
            data.mortality_risk = predictMortality(data);
            data.farm_health = calculateHealth(data);
            data.recommendations =
    getRecommendation(data);
            const profitData = calculateProfit(data);

data.income = profitData.income;
data.feed_cost = profitData.feedCost;
data.profit = profitData.profit;

            // AUTO FAN CONTROL
            if (data.temperature > 35) {

                db.query(
                    "UPDATE farm_status SET fan_status='ON' WHERE id=1"
                );

                data.fan_status = "ON";

            } else if (data.temperature < 30) {

                db.query(
                    "UPDATE farm_status SET fan_status='OFF' WHERE id=1"
                );

                data.fan_status = "OFF";
            }

            res.json(data);
        }
    );
});

// ---------------- FAN CONTROL ----------------
app.post("/control/fan", (req, res) => {

    const { status } = req.body;

    db.query(
        "UPDATE farm_status SET fan_status=? WHERE id=1",
        [status],
        (err) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    error: "DB error"
                });
            }

            res.json({
                message: "Fan Updated",
                status
            });
        }
    );
});

// ---------------- LIGHT CONTROL ----------------
app.post("/control/light", (req, res) => {

    const { status } = req.body;

    db.query(
        "UPDATE farm_status SET light_status=? WHERE id=1",
        [status],
        (err) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    error: "DB error"
                });
            }

            res.json({
                message: "Light Updated",
                status
            });
        }
    );
});

// ---------------- WEEKLY REPORT ----------------
app.get("/weekly-report", (req, res) => {

    const sql = `
        SELECT
            temperature,
            ammonia,
            feed_level,
            water_level,
            dead_hens,
            egg_count
        FROM sensor_history
        ORDER BY id DESC
        LIMIT 7
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                error: "DB error"
            });
        }

        const data = result.reverse();

        let health = 100;

        let avgTemp = 0;
        let avgAmmo = 0;
        let totalDead = 0;

        data.forEach(d => {

            avgTemp += d.temperature || 0;
            avgAmmo += d.ammonia || 0;
            totalDead += d.dead_hens || 0;

        });

        if (data.length > 0) {

            avgTemp /= data.length;
            avgAmmo /= data.length;

        }

        if (avgTemp > 35) health -= 20;
        if (avgAmmo > 50) health -= 25;
        if (totalDead >= 3) health -= 30;

        health = Math.max(0, health);

        res.json({
            data,
            farm_health: health
        });
    });
});

// ---------------- SENSOR AUTO SIMULATION ----------------
setInterval(() => {

    db.query(`
        UPDATE farm_status
        SET temperature = temperature + (RAND() * 2 - 1),
            ammonia = ammonia + (RAND() * 1 - 0.5)
        WHERE id = 1
    `);

}, 5000);

// ---------------- UPDATE SENSOR ----------------
app.post("/update-sensor", (req, res) => {

    const {
        temperature = 0,
        ammonia = 0,
        water_level = 0,
        feed_level = 0,
        dead_hens = 0,
        egg_count = 0
    } = req.body;

    const sql = `
        UPDATE farm_status
        SET
            temperature=?,
            ammonia=?,
            water_level=?,
            feed_level=?,
            dead_hens=?,
            egg_count=?
        WHERE id=1
    `;

    db.query(
        sql,
        [
            temperature,
            ammonia,
            water_level,
            feed_level,
            dead_hens,
            egg_count
        ],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    error: err
                });
            }

            res.json({
                message: "Updated Successfully",
                affectedRows: result.affectedRows
            });
        }
    );
});

// ---------------- START SERVER ----------------
app.listen(5000, () => {
    console.log("🚀 Server running on http://localhost:5000");
});