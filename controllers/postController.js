const Post = require("../models/Post");

exports.viewCreateScreen = (req, res) => res.render("create-post");

exports.create = (req, res) => {
  let post = new Post(req.body, req.session.user._id);

  post
    .create()
    .then(() => {
      res.send("New post created.");
    })
    .catch((errors) => {
      res.send(errors);
    });
};

exports.viewSingle = async (req, res) => {
  try {
    let post = await Post.findSingleById(req.params.id, req.visitorId);
    res.render("single-post-screen", { post: post });
  } catch (error) {
    res.render("404");
  }
};

exports.viewEditScreen = async (req, res) => {
  try {
    // #1. Ask our Post model for the data for this relevant post (title, body content)
    let post = await Post.findSingleById(req.params.id);
    // #2. Render edit screen template
    res.render("edit-post", { post: post });
  } catch (error) {
    res.render("404");
  }
};

exports.edit = async (req, res) => {
  let post = new Post(req.body, req.visitorId, req.params.id);
  post
    .update()
    .then((status) => {
      // The post was successfully updated in the db
      // OR, user did have permission, but there were validation errors
      if (status == "success") {
        // Post was updated in db
        req.flash("success", "Post successfully updated");
        req.session.save(() => res.redirect(`/post/${req.params.id}/edit`));
      } else {
        post.errors.forEach((error) => req.flash("errors", error));
        req.session.save(() => res.redirect(`/post/${req.params.id}/edit`));
      }
    })
    .catch(() => {
      // A post with the requested id doesn't exist
      // Or, if the current visitor is not the owner of the requested post
      req.flash("errors", "You are not authorized to perform that action");
      req.session.save(() => res.redirect("/"));
    });
};
