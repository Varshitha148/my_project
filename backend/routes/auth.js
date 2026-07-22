const express = require("express");
const router = express.Router();
const db = require("../db");

// ---------------- LOGIN ----------------
router.post("/login", (req, res) => {

    const { phone, password } = req.body;

    if (!phone || !password) {
        return res.status(400).json({ message: "Phone and Password required" });
    }

    const sql = "SELECT * FROM users WHERE phone=? AND password=?";

    db.query(sql, [phone, password], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).send(err);
        }

        if (result.length > 0) {
            res.json({
                message: "Login Success",
                user: result[0]
            });
        } else {
            res.status(401).json({
                message: "Invalid Credentials"
            });
        }
    });
});

module.exports = router;