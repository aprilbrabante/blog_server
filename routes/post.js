/*****************
WORKOUT ROUTE
******************/
const express = require("express");
const postController = require("../controllers/post.js");

const { verify, verifyAdmin } = require('../auth.js');

const router = express.Router();

router.post("/addPost", verify, postController.createPost);

router.get("/getAllPosts", postController.getAllPosts);

router.get("/getPostById/:postId", verify, postController.getPostById);

router.patch("/updatePost/:postId", verify, postController.updatePost);

router.delete("/deletePost/:postId", verify, postController.deletePost);

router.patch("/addComment/:postId", verify, postController.addComment);

router.get("/getComments/:postId", verify, postController.getComments);

router.delete('/:postId/comments/:commentId', verify, postController.deleteComment);

module.exports = router;