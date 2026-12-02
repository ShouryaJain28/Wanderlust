if (process.env.NODE_ENV != "production"){
require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utility/ExpressError.js"); 
const session = require("express-session"); // requiring express-session
const MongoStore = require('connect-mongo'); //connecting mongo
const flash = require("connect-flash");// requiring flash
const passport = require("passport"); // requiring passport
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");



const dbUrl = process.env.ATLASDB_URL;

async function main() {
    if (!dbUrl) {
        throw new Error("ATLASDB_URL must be set");
    }
    if (!process.env.SECRET) {
        throw new Error("SECRET must be set");
    }
    await mongoose.connect(dbUrl);
}

app.set("view engine" ,"ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

//creating mongo session
const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24* 3600,
})

store.on("error", (err) => {
    console.error("MongoDB session store error:", err.message);
})

//creating express session
const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    }
};


app.use(session(sessionOptions));
app.use(flash());

//setting up configuration
app.use(passport.initialize());
app.use(passport.session());
// use static authenticate method of model in LocalStrategy
passport.use(new LocalStrategy(User.authenticate()));
// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error"); 
    res.locals.currUser = req.user;
    next();
});

app.use("/listings", listingRouter );
app.use("/listings/:id/reviews" , reviewRouter);
app.use("/", userRouter);


app.get("/",  (req, res) => {
    res.redirect("/listings")
});

//standard error for all
app.all("*", (req, res, next) => {
    next(new ExpressError(404,"Page Not Found!"));
});

//middleware for error handling
app.use((err, req , res, next) => {
    let {statusCode=500, message="Something went wrong!"} = err;
    if (err.name === "CastError") {
        statusCode = 404;
        message = "Page Not Found!";
    } else if (err.isJoi) {
        statusCode = 400;
        message = err.details.map((detail) => detail.message).join(", ");
    }
    res.status (statusCode).render("error.ejs", { message });
});

main()
    .then(() => {
        app.listen(process.env.PORT || 8080, () => {
            console.log(`Server is listening on port ${process.env.PORT || 8080}`);
        });
    })
    .catch((err) => {
        console.error(`Unable to start application: ${err.message}`);
        process.exitCode = 1;
    });

