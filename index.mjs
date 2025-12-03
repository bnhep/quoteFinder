import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

app.use((req, res, next) =>{
    res.locals.currentPage = req.path;
    next();
});

//setting up database connection pool
const pool = mysql.createPool({
    host: "d13xat1hwxt21t45.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "x60npzp010yduc9z",
    password: "e4hohaoatagh1nhc",
    database: "dedgp2co8i984y86",
    connectionLimit: 10,
    waitForConnections: true
});

//routes
//Grabs the authors and categories to display in the form inputs
app.get('/', async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName 
                FROM q_authors 
                ORDER BY lastName`;
    const [rows] = await pool.query(sql);

    let sqlCategories = `SELECT DISTINCT category
                        FROM q_quotes
                        ORDER BY category ASC`;
    const [categoryRows] = await pool.query(sqlCategories);

   res.render('index',{"authors":rows, "categories": categoryRows});
});

//Searchbykeyword route that routes to results to display the quotes
app.get('/searchByKeyword', async (req, res) => {
   let keyword = req.query.keyword;
   let sql = `SELECT quote, authorId, firstName, lastName 
               FROM q_quotes 
               NATURAL JOIN q_authors 
               WHERE quote LIKE ?`;
   let sqpParams = [`%${keyword}%`];
   const [rows] = await pool.query(sql, sqpParams);
   res.render("results", {"quotes": rows});
});

//Search by author by id to display the quotes
app.get('/searchByAuthor', async (req, res) => {
   let userAuthorId = req.query.authorId;
   let sql = `SELECT authorId, firstName, lastName, quote
               FROM q_quotes 
               NATURAL JOIN q_authors 
               WHERE authorId = ?`;
   let sqpParams = [userAuthorId];
   const [rows] = await pool.query(sql, sqpParams);
   res.render("results", {"quotes": rows});
});

//Search by category to display the 
app.get('/searchByCategory', async (req, res) => {
   let userCategory = req.query.category;
   let sql = `SELECT quoteId, authorId, firstName, lastName, quote, category
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE category = ?
               ORDER BY lastName`;
   let sqlParams = [userCategory];
   const [rows] = await pool.query(sql, sqlParams);
   res.render("results", {"quotes": rows });
});

//Search by likes to display quotes
app.get('/searchByLikes', async (req, res) => {
    let min = req.query.minLikes;
    let max = req.query.maxLikes;

    let sql = `SELECT quoteId, authorId, firstName, lastName, quote, category, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE likes BETWEEN ? AND ?`;

    let sqlParams = [min, max];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results",{"quotes": rows});

});

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql =  `SELECT *
                FROM q_authors
                WHERE authorId = ?`;
    const [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
});

app.get("/dbTest", async(req, res) => {
   try {
      let sql = "SELECT * FROM q_authors";
        const [rows] = await pool.query(sql);
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})