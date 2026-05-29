/** Integration tests for the /books routes.
 *
 *  IMPORTANT: NODE_ENV must be "test" before app/db are loaded
 *  so we connect to the books-test database (per config.js).
 */

process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../app");
const db = require("../db");

// Sample book used as a seed for most tests
let sampleBook = {
  isbn: "0691161518",
  amazon_url: "http://a.co/eobPtX2",
  author: "Matthew Lane",
  language: "english",
  pages: 264,
  publisher: "Princeton University Press",
  title: "Power-Up: Unlocking the Hidden Mathematics in Video Games",
  year: 2017,
};

beforeEach(async () => {
  await db.query("DELETE FROM books");
  await db.query(
    `INSERT INTO books (isbn, amazon_url, author, language,
                        pages, publisher, title, year)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      sampleBook.isbn,
      sampleBook.amazon_url,
      sampleBook.author,
      sampleBook.language,
      sampleBook.pages,
      sampleBook.publisher,
      sampleBook.title,
      sampleBook.year,
    ],
  );
});

afterAll(async () => {
  await db.end();
});

// ============================================
// GET /books
// ============================================
describe("GET /books", () => {
  test("returns the list of books", async () => {
    const res = await request(app).get("/books");
    expect(res.statusCode).toBe(200);
    expect(res.body.books).toHaveLength(1);
    expect(res.body.books[0]).toEqual(sampleBook);
  });
});

// ============================================
// GET /books/:isbn
// ============================================
describe("GET /books/:isbn", () => {
  test("returns a single book", async () => {
    const res = await request(app).get(`/books/${sampleBook.isbn}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.book).toEqual(sampleBook);
  });

  test("404 when isbn does not exist", async () => {
    const res = await request(app).get("/books/nope");
    expect(res.statusCode).toBe(404);
  });
});

// ============================================
// POST /books (validation tests)
// ============================================
describe("POST /books", () => {
  test("creates a new book with valid data", async () => {
    const newBook = {
      isbn: "9999999999",
      amazon_url: "http://a.co/test",
      author: "Test Author",
      language: "english",
      pages: 100,
      publisher: "Test Pub",
      title: "Test Book",
      year: 2020,
    };
    const res = await request(app).post("/books").send(newBook);
    expect(res.statusCode).toBe(201);
    expect(res.body.book).toEqual(newBook);
  });

  test("400 when required field is missing", async () => {
    const res = await request(app)
      .post("/books")
      .send({ isbn: "123", title: "Incomplete" });
    expect(res.statusCode).toBe(400);
  });

  test("400 when pages is not an integer", async () => {
    const res = await request(app)
      .post("/books")
      .send({ ...sampleBook, isbn: "newisbn", pages: "many" });
    expect(res.statusCode).toBe(400);
  });

  test("400 when year is out of range", async () => {
    const res = await request(app)
      .post("/books")
      .send({ ...sampleBook, isbn: "newisbn", year: 999 });
    expect(res.statusCode).toBe(400);
  });

  test("400 when extra unknown field is sent", async () => {
    const res = await request(app)
      .post("/books")
      .send({ ...sampleBook, isbn: "newisbn", badField: "junk" });
    expect(res.statusCode).toBe(400);
  });
});

// ============================================
// PUT /books/:isbn
// ============================================
describe("PUT /books/:isbn", () => {
  test("updates a book", async () => {
    const update = {
      amazon_url: "http://a.co/updated",
      author: "Updated Author",
      language: "english",
      pages: 300,
      publisher: "Updated Pub",
      title: "Updated Title",
      year: 2021,
    };
    const res = await request(app)
      .put(`/books/${sampleBook.isbn}`)
      .send(update);
    expect(res.statusCode).toBe(200);
    expect(res.body.book).toEqual({ isbn: sampleBook.isbn, ...update });
  });

  test("400 when trying to update isbn", async () => {
    const res = await request(app)
      .put(`/books/${sampleBook.isbn}`)
      .send({ ...sampleBook, isbn: "different" });
    expect(res.statusCode).toBe(400);
  });

  test("400 when required field is missing in update", async () => {
    const res = await request(app)
      .put(`/books/${sampleBook.isbn}`)
      .send({ title: "Only title" });
    expect(res.statusCode).toBe(400);
  });

  test("404 when isbn does not exist", async () => {
    const update = {
      amazon_url: "http://a.co/x",
      author: "A",
      language: "english",
      pages: 1,
      publisher: "P",
      title: "T",
      year: 2020,
    };
    const res = await request(app).put("/books/nope").send(update);
    expect(res.statusCode).toBe(404);
  });
});

// ============================================
// DELETE /books/:isbn
// ============================================
describe("DELETE /books/:isbn", () => {
  test("deletes a book", async () => {
    const res = await request(app).delete(`/books/${sampleBook.isbn}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: "Book deleted" });
  });

  test("404 when isbn does not exist", async () => {
    const res = await request(app).delete("/books/nope");
    expect(res.statusCode).toBe(404);
  });
});
