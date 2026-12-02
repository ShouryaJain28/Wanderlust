# Wanderlust

Wanderlust is a full-stack travel listing application inspired by Airbnb. It allows users to discover destinations, create listings, upload listing images, leave reviews, and view listing locations on an interactive map.

**Live demo:** [wanderlust-cq5m.onrender.com](https://wanderlust-cq5m.onrender.com/listings)

## Features

- Create, edit, and delete travel listings
- Upload and store listing images with Cloudinary
- Geocode listing locations and display them with Mapbox
- Register, log in, and log out with Passport authentication
- Restrict listing and review management to authorized users
- Add and remove reviews with ratings
- Server-side validation with Joi
- Flash messages and centralized error handling
- MongoDB-backed user sessions

## Technology Stack

- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **Frontend:** EJS, Bootstrap, HTML, CSS, JavaScript
- **Authentication:** Passport Local, passport-local-mongoose
- **Sessions:** express-session, connect-mongo
- **File uploads:** Multer, Cloudinary
- **Maps:** Mapbox SDK
- **Validation:** Joi
- **Testing:** Playwright

## Prerequisites

- Node.js 18 or later
- npm
- A MongoDB database, such as MongoDB Atlas
- A Cloudinary account
- A Mapbox access token

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd Wanderlust
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
ATLASDB_URL=mongodb+srv://<username>:<password>@<cluster>/<database>
SECRET=<a-long-random-session-secret>
CLOUD_NAME=<cloudinary-cloud-name>
CLOUD_API_KEY=<cloudinary-api-key>
CLOUD_API_SECRET=<cloudinary-api-secret>
MAP_TOKEN=<mapbox-access-token>

# Optional
PORT=8080
```

`ATLASDB_URL`, `SECRET`, and `MAP_TOKEN` are required by the application. Cloudinary variables are required for image uploads.

### 4. Start the application

```bash
npm start
```

Open [http://localhost:8080](http://localhost:8080). The root URL redirects to `/listings`.

## Optional: Seed the Database

The project includes sample listing data and a database initialization script:

```bash
node init/index.js
```

The seed script requires `ATLASDB_URL` and `MAP_TOKEN`, and it inserts sample listings only when matching title, location, and country combinations do not already exist.

## Application Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/listings` | List all listings |
| GET | `/listings/new` | Display the listing creation form |
| POST | `/listings` | Create a listing |
| GET | `/listings/:id` | Show one listing |
| GET | `/listings/:id/edit` | Edit an owned listing |
| PUT | `/listings/:id` | Update an owned listing |
| DELETE | `/listings/:id` | Delete an owned listing |
| POST | `/listings/:id/reviews` | Add a review |
| DELETE | `/listings/:id/reviews/:reviewId` | Delete an owned review |
| GET/POST | `/signup` | Display or submit the signup form |
| GET/POST | `/login` | Display or submit the login form |
| GET | `/logout` | Log out the current user |

## Testing

The Playwright test suite starts the application automatically and uses port `8080`.

```bash
npm test
```

Run tests in headed mode:

```bash
npm run test:headed
```

Tests require valid MongoDB, Cloudinary, and Mapbox configuration because they exercise database records, image uploads, and geocoding.

Playwright reports are generated in `playwright-report/`, while run artifacts are stored in `test-results/`.

## Project Structure

```text
Wanderlust/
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
├── middleware.js      # Authentication, authorization, and validation
├── schema.js          # Joi validation schemas
└── package.json
```

## Deployment

The application can be deployed to Node.js-compatible hosting platforms such as Render.

Set `ATLASDB_URL`, `SECRET`, `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`, and `MAP_TOKEN` in the hosting environment. Set `NODE_ENV=production` and provide the platform-assigned `PORT` value if needed.

## License

ISC
