# Showcaser

A professional web platform for developers to showcase UI components and CSS backgrounds with **live previews** and **copy-ready code**.

Built with **HTML, CSS, JavaScript, Node.js, Express, and MongoDB Atlas**.

---

## Features

- **Live Previews** — Every component and background renders in a sandboxed live preview
- **Copy-Ready Code** — One-click copy for HTML, CSS, and JavaScript
- **Search & Filter** — Find components/backgrounds by category, keyword, or sort order
- **Submit Creations** — Developers can submit their own UI components and backgrounds
- **Real-Time Preview** — See your creation render live as you type on the submit page
- **Like System** — Community engagement through likes
- **22 Categories** — 13 component types + 9 background types
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Dark Theme** — Professional dark UI with accent colors
- **Production Ready** — Helmet security, rate limiting, input validation, compression

---

## Tech Stack

| Layer        | Technology                            |
| ------------ | ------------------------------------- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript       |
| **Backend**  | Node.js, Express 5                    |
| **Database** | MongoDB Atlas (Mongoose ODM)          |
| **Security** | Helmet, CORS, express-rate-limit      |
| **Other**    | compression, morgan, express-validator|

---

## Project Structure

```
showcaser/
├── server.js                 # Express server entry point
├── config/
│   └── db.js                 # MongoDB connection config
├── models/
│   ├── Component.js          # UI component schema
│   └── Background.js         # CSS background schema
├── routes/api/
│   ├── components.js         # Components CRUD API
│   ├── backgrounds.js        # Backgrounds CRUD API
│   └── categories.js         # Category listing API
├── public/
│   ├── index.html            # Home page
│   ├── components.html       # Browse components
│   ├── backgrounds.html      # Browse backgrounds
│   ├── submit.html           # Submit new creations
│   ├── 404.html              # Custom 404 page
│   ├── css/
│   │   └── style.css         # Complete stylesheet
│   └── js/
│       ├── app.js            # Shared logic (API, modals, previews)
│       ├── home.js           # Home page script
│       ├── components.js     # Components page script
│       ├── backgrounds.js    # Backgrounds page script
│       └── submit.js         # Submit page script
├── seed/
│   └── seed.js               # Database seed script
├── .env                      # Environment variables (not committed)
├── .gitignore
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **MongoDB Atlas** account (free tier works) — [Sign up](https://cloud.mongodb.com/)
  - Or a local MongoDB instance running on `mongodb://localhost:27017`

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd showcaser
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/showcaser?retryWrites=true&w=majority
NODE_ENV=development
```

Replace the `MONGODB_URI` with your actual MongoDB Atlas connection string.

> **How to get your MongoDB Atlas URI:**
> 1. Go to [cloud.mongodb.com](https://cloud.mongodb.com/) and sign in
> 2. Create a free cluster (or use an existing one)
> 3. Click **Connect** → **Connect your application**
> 4. Copy the connection string and replace `<password>` with your database user password

### 4. Seed the Database (Optional)

Populate the database with 12 sample components and 10 sample backgrounds:

```bash
npm run seed
```

### 5. Start the Server

**Development** (with auto-restart):
```bash
npm run dev
```

**Production**:
```bash
npm start
```

### 6. Open in Browser

Navigate to **http://localhost:3000**

---

## How to Submit Your Work

Follow these steps to submit a UI component or CSS background to Showcaser:

### Step 1: Navigate to the Submit Page

Click the **"+ Submit"** button in the navigation bar, or go directly to:
```
http://localhost:3000/submit
```

### Step 2: Choose Your Creation Type

At the top of the form, you'll see two buttons:

- **Component** — For UI elements (buttons, cards, forms, loaders, etc.)
- **Background** — For CSS backgrounds (gradients, patterns, animations, etc.)

Click the one that matches your creation.

### Step 3: Fill in the Details

| Field           | Required | Description                                       |
| --------------- | -------- | --------------------------------------------------|
| **Title**       | Yes      | A descriptive name (max 100 characters)           |
| **Description** | Yes      | What makes it special (max 500 characters)        |
| **Category**    | Yes      | Select the best matching category                 |
| **Author**      | No       | Your name (defaults to "Anonymous")               |
| **Tags**        | No       | Comma-separated keywords, e.g. `hover, animation` |

### Step 4: Write Your Code

**For Components:**
- **HTML** (required) — The markup for your component
- **CSS** (required) — The styles for your component
- **JavaScript** (optional) — Any interactivity logic

**For Backgrounds:**
- **CSS** (required) — The CSS properties for your background

> **Tip:** The live preview on the right side updates automatically as you type.
> You can also click the **Preview** button to manually refresh it.

### Step 5: Preview Your Work

The **Live Preview** panel on the right shows exactly how your creation will look.
Make sure it renders correctly before submitting.

### Step 6: Submit

Click the **Submit** button. On success:
- You'll see a success notification
- You'll be redirected to the components or backgrounds page
- Your creation will appear in the listing immediately

---

## Example Submissions

### Button Component

**Title:** `Neon Glow Button`
**Category:** `Buttons`
**HTML:**
```html
<button class="neon-btn">Hover Me</button>
```
**CSS:**
```css
.neon-btn {
  padding: 14px 36px;
  font-size: 16px;
  font-weight: 600;
  color: #00fff5;
  background: transparent;
  border: 2px solid #00fff5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.4s ease;
  font-family: inherit;
}
.neon-btn:hover {
  color: #0a0a0f;
  background: #00fff5;
  box-shadow: 0 0 20px #00fff5, 0 0 60px rgba(0, 255, 245, 0.3);
}
```

### Background

**Title:** `Dot Grid Pattern`
**Category:** `Patterns`
**CSS:**
```css
background-color: #0f0f1a;
background-image: radial-gradient(circle, rgba(108, 92, 231, 0.15) 1px, transparent 1px);
background-size: 24px 24px;
```

---

## API Endpoints

### Components

| Method   | Endpoint                      | Description               |
| -------- | ----------------------------- | --------------------------|
| `GET`    | `/api/components`             | List with filter/paginate |
| `GET`    | `/api/components/:id`         | Get single component      |
| `POST`   | `/api/components`             | Create new component      |
| `PATCH`  | `/api/components/:id/like`    | Like a component          |
| `DELETE` | `/api/components/:id`         | Delete a component        |

### Backgrounds

| Method   | Endpoint                      | Description               |
| -------- | ----------------------------- | --------------------------|
| `GET`    | `/api/backgrounds`            | List with filter/paginate |
| `GET`    | `/api/backgrounds/:id`        | Get single background     |
| `POST`   | `/api/backgrounds`            | Create new background     |
| `PATCH`  | `/api/backgrounds/:id/like`   | Like a background         |
| `DELETE` | `/api/backgrounds/:id`        | Delete a background       |

### Categories

| Method | Endpoint           | Description               |
| ------ | ------------------ | --------------------------|
| `GET`  | `/api/categories`  | Get all category options   |

### Query Parameters (GET list endpoints)

| Parameter   | Type    | Description                                            |
| ----------- | ------- | ------------------------------------------------------ |
| `page`      | number  | Page number (default: 1)                               |
| `limit`     | number  | Items per page, 1–50 (default: 12)                     |
| `category`  | string  | Filter by category (e.g., `buttons`, `gradients`)      |
| `search`    | string  | Full-text search on title, description, and tags       |
| `sort`      | string  | `newest`, `oldest`, `popular`, `mostViewed`            |
| `featured`  | boolean | `true` to show only featured items                     |

---

## Scripts

| Command         | Description                             |
| --------------- | --------------------------------------- |
| `npm start`     | Start the production server             |
| `npm run dev`   | Start with nodemon (auto-restart)       |
| `npm run seed`  | Seed database with sample data          |

---

## License

ISC
