/** Routes for /books with JSONSchema validation. */

const express = require("express");
const jsonschema = require("jsonschema");

const Book = require("../models/book");
const ExpressError = require("../expressError");
const bookSchemaNew = require("../schemas/bookSchemaNew.json");
const bookSchemaUpdate = require("../schemas/bookSchemaUpdate.json");

const router = new express.Router();

/** Helper: validate req.body against a schema, throw 400 if invalid.
 *  Builds an array of human-readable messages and stuffs them all
 *  into one ExpressError so the client sees every problem at once. */
function validateBody(body, schema) {
  const result = jsonschema.validate(body, schema);
  if (!result.valid) {
    const errors = result.errors.map((e) => e.stack);
    throw new ExpressError(errors, 400);
  }
}

/** GET / - list all books */
router.get("/", async (req, res, next) => {
  try {
    const books = await Book.findAll();
    return res.json({ books });
  } catch (err) {
    return next(err);
  }
});

/** GET /:isbn - one book */
router.get("/:isbn", async (req, res, next) => {
  try {
    const book = await Book.findOne(req.params.isbn);
    return res.json({ book });
  } catch (err) {
    return next(err);
  }
});

/** POST / - create a book (validate body first) */
router.post("/", async (req, res, next) => {
  try {
    validateBody(req.body, bookSchemaNew);
    const book = await Book.create(req.body);
    return res.status(201).json({ book });
  } catch (err) {
    return next(err);
  }
});

/** PUT /:isbn - update a book (validate body first) */
router.put("/:isbn", async (req, res, next) => {
  try {
    // Reject attempts to change the isbn via the body
    if ("isbn" in req.body) {
      throw new ExpressError("Cannot change ISBN via update", 400);
    }
    validateBody(req.body, bookSchemaUpdate);
    const book = await Book.update(req.params.isbn, req.body);
    return res.json({ book });
  } catch (err) {
    return next(err);
  }
});

/** DELETE /:isbn */
router.delete("/:isbn", async (req, res, next) => {
  try {
    await Book.remove(req.params.isbn);
    return res.json({ message: "Book deleted" });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
