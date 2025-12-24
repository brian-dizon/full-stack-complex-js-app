const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const { marked } = require("marked");
const sanitizeHTML = require("sanitize-html");
const app = express();

let sessionOptions = session({
  secret: "JS is awesome",
  store: new MongoStore({ client: require("./db"), dbName: "ComplexApp" }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,
    httpOnly: true,
    sameSite: "strict",
  },
});

app.use(sessionOptions);
app.use(flash());

app.use((req, res, next) => {
  // Make our markdown function available on .ejs templates
  res.locals.filterUserHTML = (content) => {
    return sanitizeHTML(marked(content), {
      allowedTags: ["p", "br", "ul", "ol", "li", "strong", "bold", "i", "em", "h1", "h2", "h3", "h4", "h5", "h6"],
      allowedAttributes: {},
    });
  };

  // Make all error and success flash messages available on all view templates
  res.locals.errors = req.flash("errors");
  res.locals.success = req.flash("success");
  // Make current user id available on the req object
  if (req.session.user) {
    req.visitorId = req.session.user._id;
  } else {
    req.visitorId = 0;
  }
  // Make user session data available within view templates
  res.locals.user = req.session.user;
  next();
});

const router = require("./router");

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use(express.static("public"));
app.set("views", "views");
app.set("view engine", "ejs");

app.use("/", router);

module.exports = app;
