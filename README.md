
# 🌍 Wanderlust

### Discover. Explore. Experience.

Wanderlust is a full-stack travel listing web application inspired by Airbnb. It allows users to explore beautiful destinations, discover unique stays, create their own travel listings, upload property images, share reviews, and explore locations through interactive maps.

🔗 **Live Demo:** [Explore Wanderlust](https://wanderlust-cq5m.onrender.com/listings)

---

## ✨ Features

- 🏡 **Explore Listings** – Discover unique stays and travel destinations.
- ➕ **Create Listings** – Add properties with descriptions, prices, locations, and images.
- ✏️ **Manage Listings** – Edit and delete your own listings.
- ☁️ **Cloudinary Integration** – Upload and store listing images.
- 🗺️ **Interactive Maps** – View listing locations using Mapbox.
- 🔐 **User Authentication** – Register, log in, and log out securely using Passport.
- ⭐ **Reviews & Ratings** – Share experiences through comments and ratings.
- 🛡️ **Authorization** – Restrict listing and review management to authorized users.
- ✅ **Form Validation** – Validate user input using Joi.
- 💬 **Flash Messages** – Display success and error notifications.
- 🗄️ **Session Management** – Store user sessions in MongoDB.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Frontend | EJS, Bootstrap, HTML, CSS, JavaScript |
| Authentication | Passport Local, passport-local-mongoose |
| Sessions | express-session, connect-mongo |
| File Uploads | Multer, Cloudinary |
| Maps | Mapbox SDK |
| Validation | Joi |
| Testing | Playwright |
| Deployment | Render |

---

## ⚙️ Prerequisites

Before running the project, make sure you have:

- Node.js 18 or later
- npm
- MongoDB database (MongoDB Atlas recommended)
- Cloudinary account
- Mapbox access token

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/ShouryaJain28/Wanderlust.git
cd Wanderlust
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
ATLASDB_URL=your_mongodb_connection_string
SECRET=your_session_secret

CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

MAP_TOKEN=your_mapbox_access_token

# Optional
PORT=8080
```

**Note:** Replace the placeholder values with your actual credentials. Never upload your `.env` file or expose your API keys publicly.

`ATLASDB_URL`, `SECRET`, and `MAP_TOKEN` are required by the application. Cloudinary credentials are required for image uploads.

### 4. Start the Application

```bash
npm start
```

Open your browser and visit:

http://localhost:8080

The root URL automatically redirects to `/listings`.

---

## 🌱 Optional: Seed the Database

The project includes sample listing data and a database initialization script.

Run:

```bash
node init/index.js
```

The seed script requires `ATLASDB_URL` and `MAP_TOKEN`. It inserts sample listings only when matching title, location, and country combinations do not already exist.

---

## 📌 Application Routes

| Method | Route | Description |
|---|---|---|
| GET | `/listings` | Display all listings |
| GET | `/listings/new` | Display listing creation form |
| POST | `/listings` | Create a new listing |
| GET | `/listings/:id` | View listing details |
| GET | `/listings/:id/edit` | Edit an owned listing |
| PUT | `/listings/:id` | Update a listing |
| DELETE | `/listings/:id` | Delete a listing |
| POST | `/listings/:id/reviews` | Add a review |
| DELETE | `/listings/:id/reviews/:reviewId` | Delete an owned review |
| GET/POST | `/signup` | User registration |
| GET/POST | `/login` | User authentication |
| GET | `/logout` | Log out |

---

## 🧪 Testing

Wanderlust uses Playwright for end-to-end testing.

Run the test suite:

```bash
npm test
```

Run tests in headed mode:

```bash
npm run test:headed
```

The Playwright test suite starts the application automatically and uses port `8080`.

Tests require valid MongoDB, Cloudinary, and Mapbox configuration because they exercise database records, image uploads, and geocoding.

Test reports are generated in:

- `playwright-report/`
- `test-results/`

---

## 📂 Project Structure

```text
Wanderlust/
│
├── controllers/       # Request handling and application logic
├── init/              # Sample data and database seeding
├── models/            # Mongoose models
├── public/            # Browser assets
│   ├── css/
│   └── js/
├── routes/            # Express routes
├── tests/             # Playwright end-to-end tests
├── utility/           # Shared errors and async helpers
├── views/             # EJS templates
├── app.js             # Application entry point
├── cloudConfig.js     # Cloudinary and Multer configuration
├── middleware.js      # Authentication, authorization, validation
├── schema.js          # Joi validation schemas
└── package.json
```

---

## ☁️ Deployment

Wanderlust is deployed using **Render**.

🔗 **Live Application:** [https://wanderlust-cq5m.onrender.com/listings](https://wanderlust-cq5m.onrender.com/listings)

To deploy your own instance:

1. Push the project to GitHub.
2. Create a new Web Service on Render.
3. Connect your GitHub repository.
4. Set the build command to `npm install`.
5. Set the start command to `npm start`.
6. Configure the required environment variables.
7. Deploy your application.

Set `NODE_ENV=production` in the hosting environment. Render provides the `PORT` environment variable automatically.

---

## 👨‍💻 Author

**Shourya Jain**

- GitHub: [@ShouryaJain28](https://github.com/ShouryaJain28)

---

## 📄 License

This project is licensed under the **ISC License**.

See the [LICENSE](LICENSE) file for details.

