/** Book model for the bookstore.
 *
 *  Each method runs one parameterized SQL query against the books
 *  table and returns the resulting row(s). Throws an ExpressError
 *  on not-found / bad-input cases so routes can let the error
 *  middleware format the response.
 */

const db = require("../db");
const ExpressError = require("../expressError");

class Book {
  /** Get all books (alphabetical by title). */
  static async findAll() {
    const result = await db.query(
      `SELECT isbn, amazon_url, author, language,
              pages, publisher, title, year
         FROM books
         ORDER BY title`,
    );
    return result.rows;
  }

  /** Get one book by isbn; 404 if none. */
  static async findOne(isbn) {
    const result = await db.query(
      `SELECT isbn, amazon_url, author, language,
              pages, publisher, title, year
         FROM books
         WHERE isbn = $1`,
      [isbn],
    );
    if (result.rows.length === 0) {
      throw new ExpressError(`No book with isbn '${isbn}'`, 404);
    }
    return result.rows[0];
  }

  /** Insert a new book and return it. */
  static async create(data) {
    const result = await db.query(
      `INSERT INTO books (isbn, amazon_url, author, language,
                          pages, publisher, title, year)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING isbn, amazon_url, author, language,
                   pages, publisher, title, year`,
      [
        data.isbn,
        data.amazon_url,
        data.author,
        data.language,
        data.pages,
        data.publisher,
        data.title,
        data.year,
      ],
    );
    return result.rows[0];
  }

  /** Replace a book by isbn; 404 if none. */
  static async update(isbn, data) {
    const result = await db.query(
      `UPDATE books
          SET amazon_url=$1, author=$2, language=$3, pages=$4,
              publisher=$5, title=$6, year=$7
        WHERE isbn = $8
        RETURNING isbn, amazon_url, author, language,
                  pages, publisher, title, year`,
      [
        data.amazon_url,
        data.author,
        data.language,
        data.pages,
        data.publisher,
        data.title,
        data.year,
        isbn,
      ],
    );
    if (result.rows.length === 0) {
      throw new ExpressError(`No book with isbn '${isbn}'`, 404);
    }
    return result.rows[0];
  }

  /** Delete a book by isbn; 404 if none. */
  static async remove(isbn) {
    const result = await db.query(
      `DELETE FROM books WHERE isbn = $1 RETURNING isbn`,
      [isbn],
    );
    if (result.rows.length === 0) {
      throw new ExpressError(`No book with isbn '${isbn}'`, 404);
    }
  }
}

module.exports = Book;
