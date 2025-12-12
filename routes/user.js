/*****************
USER ROUTE
******************/
const express = require("express");
const userController = require("../controllers/user");

const { verify, isLoggedIn, verifyAdmin } = require('../auth.js');

//[SECTION] Routing Component
const router = express.Router();

router.post("/register", userController.registerUser);

router.post("/login", userController.loginUser);

router.get("/details", verify, userController.getProfile);

router.get("/all", verify, verifyAdmin, userController.getAllUsers);

module.exports = router;