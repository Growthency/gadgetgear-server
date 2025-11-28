const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.gn5tufg.mongodb.net/?retryWrites=true&w=majority`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // await client.connect();
    const db = client.db("gadgetGearDB");
    const productsCollection = db.collection("products");
    const usersCollection = db.collection("users");

    console.log("✅ DB Connected & Server Ready");

    // --- User API ---
    app.post("/register", async (req, res) => {
      const user = req.body;
      const query = { email: user.email };
      const existingUser = await usersCollection.findOne(query);
      if (existingUser) {
        return res.send({ message: "User already exists", insertedId: null });
      }
      const result = await usersCollection.insertOne(user);
      res.send(result);
    });

    app.get("/user/:email", async (req, res) => {
      const email = req.params.email;
      const result = await usersCollection.findOne({ email: email });
      res.send(result);
    });

    // --- Product API ---

    app.post("/products", async (req, res) => {
      try {
        const product = req.body;
        console.log("📥 Receiving product:", product.title);
        const result = await productsCollection.insertOne(product);
        res.send(result);
      } catch (error) {
        console.error("❌ Add Product Error:", error);
        res.status(500).send({ message: "Error adding product" });
      }
    });

    // 2. Get All Products
    app.get("/products", async (req, res) => {
      const { search, category } = req.query;
      let query = {};
      if (search) query.title = { $regex: search, $options: "i" };
      if (category) query.category = category;
      const result = await productsCollection.find(query).toArray();
      res.send(result);
    });

    // 3. Get Single Product
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.findOne(query);
      res.send(result);
    });

    // 4. Delete Product
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.deleteOne(query);
      res.send(result);
    });

    app.get("/", (req, res) => {
      res.send("GadgetGear Server Running");
    });
  } finally {
    //
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
