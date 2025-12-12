/*****************
POST CONTROLLER
******************/
const Post = require("../models/Post");

const auth = require("../auth");
const { errorHandler } = require("../auth");

module.exports.createPost = (req, res) => {

	const {title, content} = req.body;
	const userId = req.user.id;

	// Input Validation Check
	if (!title || !content) {
		return res.status(400).send({ error: "Input all required fields" });
	}

	// Create New Post
	let newPost = new Post({
		title: title,
		content: content,
		createdBy: userId
	});

	return newPost.save()
	.then((result) => res.status(201).send(result))
	.catch(error => errorHandler(error, req, res))
}

module.exports.getAllPosts = (req, res) => {
	return Post.find({})
	.sort({ createdAt: -1 })
	.populate("createdBy", "username") // populate post author username
	.populate("comments.userId", "username") // populate comment authors
	.then(posts => {
		if(!posts){
			return res.status(404).send({ error: "No post found" })
		} else {
			return res.status(200).send({posts : posts});
		}  
	})
	.catch(error => errorHandler(error, req, res));
};


module.exports.getPostById = (req, res) => {

	const postId = req.params.postId;

	return Post.findById(postId)
		.then(post => {
			if (!post) {
				return res.status(404).send({ error: "Post not found" });
			} else {
				return res.status(200).send({ post });
			}
		})
		.catch(error => errorHandler(error, req, res));
};

module.exports.updatePost = (req, res) => {

	const postId = req.params.postId;
	const {title, content} = req.body;

	let updatePost = {
		title: title,
		content: content
	}

	return Post.findByIdAndUpdate(postId, updatePost, { new: true })
	.then(post => {
		if(post) {
			res.status(200).send({ 
				message: "Post updated successfully",
				"updatedPost" : post
			});
		} else {
			res.status(404).send({ error: "Post not found" });
		}
	})
	.catch(error => errorHandler(error, req, res));
}

module.exports.deletePost = (req, res) => {

	const postId = req.params.postId;

	return Post.findByIdAndDelete(postId)
		.then(post => {
			if (post) {
				res.status(200).send({
					message: "Post deleted successfully"
				});
			} else {
				res.status(404).send({ error: "Post not found" });
			}
		})
		.catch(error => errorHandler(error, req, res));
};

module.exports.addComment = (req, res) => {

	const postId = req.params.postId;
	const userId = req.user.id;
	const { comment } = req.body;

	// Build the subdocument
	const newComment = {
		userId: userId,
		comment: comment
	};

	return Post.findByIdAndUpdate(
		postId,
		{ $push: { comments: newComment } },
		{ new: true }
	).populate('comments.userId', 'username')
	.then(post => {
		if (!post) {
			return res.status(404).send({ error: "Post not found" });
		}

		return res.status(200).send({
			message: "Comment added successfully",
			updatedPost: post
		});
	})
	.catch(error => errorHandler(error, req, res));
};

module.exports.getComments = (req, res) => {

  const postId = req.params.postId;

  return Post.findById(postId)
    .then(post => {
      if (!post) {
        return res.status(404).send({ error: "Post not found" });
      }

      return res.status(200).send({ comments: post.comments });
    })
    .catch(error => errorHandler(error, req, res));
};

module.exports.deleteComment = async (req, res) => {
  try {
    const { postId, commentId } = req.params;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).send({ error: 'Post not found' });

    const commentIndex = post.comments.findIndex(c => c._id.toString() === commentId);
    if (commentIndex === -1) return res.status(404).json({ error: 'Comment not found' });

    post.comments.splice(commentIndex, 1);

    await post.save();

    // Populate userId for remaining comments
    const updatedPost = await Post.findById(postId)
      .populate('createdBy', 'username')
      .populate('comments.userId', 'username');

    return res.status(200).json({ 
      message: 'Comment deleted successfully', 
      updatedPost 
    });

  } catch (error) {
    errorHandler(error, req, res);
  }
};
