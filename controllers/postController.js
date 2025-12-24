const Post = require("../models/Post");

exports.viewCreateScreen = (req, res) => res.render("create-post");

exports.create = (req, res) => {
  let post = new Post(req.body, req.session.user._id);

  post
    .create()
    .then((newId) => {
      req.flash("success", "New post successfully created.");
      req.session.save(() => res.redirect(`/post/${newId}`));
    })
    .catch((errors) => {
      errors.forEach((error) => req.flash("errors", error));
      req.session.save(() => res.redirect("/create-post"));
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

// exports.viewEditScreen = async (req, res) => {
//   try {
//     // #1. Ask our Post model for the data for this relevant post (title, body content)
//     let post = await Post.findSingleById(req.params.id);
//     // #2. Render edit screen template
//     if (post.authorId == req.visitorId) {
//       res.render("edit-post", { post: post });
//     } else {
//       req.flash("errors", "You don't have permission to perform that action.");
//       req.session.save(() => res.redirect("/"));
//     }
//   } catch (error) {
//     res.render("404");
//   }
// };

exports.viewEditScreen = async function (req, res) {
  try {
    let post = await Post.findSingleById(req.params.id, req.visitorId);
    if (post.isVisitorOwner) {
      res.render("edit-post", { post: post });
    } else {
      req.flash("errors", "You do not have permission to perform that action.");
      req.session.save(() => res.redirect("/"));
    }
  } catch {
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

exports.delete = async (req, res) => {
  Post.delete(req.params.id, req.visitorId)
    .then(() => {
      req.flash("success", "Post successfully deleted");
      req.session.save(() => res.redirect(`/profile/${req.session.user.username}`));
    })
    .catch(() => {
      req.flash("errors", "You are not authorized to perform that action");
      req.session.save(() => res.redirect("/"));
    });
};
