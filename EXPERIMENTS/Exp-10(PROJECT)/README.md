# Spendwise — Student Expense Tracker

A single-student expense-tracking full-stack project built with the same core stack as UniTrade, adapted for campus spending, hostel costs, books, transport and a monthly allowance. It stores expenses and budgets in MongoDB, not in browser local storage.

## Features
- Add, edit, view and delete expenses (CRUD via REST API).
- Record amount (INR), category, date, payment method and notes.
- Monthly overview with daily spending chart, category breakdown, today's spending, and transaction count.
- Save a monthly spending limit (allowance) and see remaining budget.
- Search and filter transactions by category, date and payment method.
- Export CSV or email your monthly spending summary with Nodemailer.
- Responsive React interface using DM Sans.
- Expense and budget documents omit receipt URLs and timestamps. MongoDB always requires `_id`.

## Technology stack (UniTrade comparison)

| Technology | Role in Spendwise |
|---|---|
| React + Vite | UI, state, forms, client-side chart and filters, development server |
| HTML, CSS, JavaScript, DM Sans | Responsive interface, typography, interaction |
| Node.js | Runs backend JavaScript |
| Express.js | REST API and middleware |
| MongoDB | Stores expenses and monthly budgets |
| Mongoose | Defines schemas, validates and queries MongoDB |
| CORS | Enables authorized frontend origins |
| express.json() | Parses JSON request bodies |
| dotenv | Reads settings from backend/.env |
| fs, path, URL (Node built-ins) | Serves the production build and resolves paths |
| Nodemailer + SMTP | Sends monthly email summaries |
| Fetch API | Sends JSON requests from React |
| Postman | Test REST API independently of React |

## Folder structure

```
StudentExpenseTracker/
├── package.json               # Run both servers from the project root
├── package-lock.json
├── .gitignore
├── README.md
├── Spendwise.postman_collection.json
├── backend/
│   ├── .env.example           # Copy to .env, do not publish actual credentials
│   ├── mailer.js              # Nodemailer SMTP setup and email helper
│   ├── server.js              # Express server and MongoDB connection
│   ├── seed.js                # Optional demo data
│   ├── models/                # Expense and Budget schemas
│   ├── routes/                # Expenses, budgets, reports APIs
│   ├── utils/                 # Input validation
│   └── test/
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx            # Dashboard, transactions, reports, dialogs
        ├── utils.js
        └── styles.css
```

The backend creates its uploads/ directory automatically.

### Key files for your viva
- `frontend/src/App.jsx`: React components, forms, dashboard, confirmation dialogs and calls to the API.
- `backend/server.js`: Express app, middleware and database connection.
- `backend/models/Expense.js` and `Budget.js`: Mongoose schemas.
- `backend/routes/expenses.js`: GET, POST, PUT and DELETE operations.
- `backend/mailer.js`: separate reusable Nodemailer helper, like UniTrade.
- `backend/routes/reports.js`: calculates a monthly summary and calls the mailer.
- `frontend/vite.config.js`: proxy forwards React requests to the Express backend.
 Do not commit it or .env to GitHub.

## Run the project on Windows / VS Code

Prerequisites:
- Node.js 20 or newer (Node.js 22 LTS is recommended).
- MongoDB Community Server running on your computer. MongoDB Compass is the graphical client; installing only Compass does not install the database server.
- VS Code with its integrated PowerShell terminal.

1. Extract the ZIP, open the StudentExpenseTracker folder in VS Code, and open the terminal.
2. Install the dependencies:

   ```powershell
   npm install
   ```

3. Create your local settings file:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

   In Git Bash or macOS/Linux, use: `cp backend/.env.example backend/.env`

4. Start MongoDB. If you installed MongoDB Community as a Windows service, open Services and start MongoDB if stopped. In Compass, connect to:

   ```
   mongodb://127.0.0.1:27017
   ```

5. From the project root, start both servers:

   ```powershell
   npm run dev
   ```

6. Open **http://localhost:5175**. The Express backend is at **http://127.0.0.1:5002**. Keep the terminal running.

The app starts empty. To populate the dashboard with 12 example expenses for the current month and a ₹6,000 budget, run the following from another terminal while MongoDB is running:

```powershell
npm run seed
```

Refresh the page. The seed command will not replace existing expenses; it skips seeding if any expenses already exist.

### Where is the MongoDB database?

The database is defined by MONGO_URI in backend/.env. It is separate from UniTrade and Prototype, although MongoDB Compass lists all databases on the same server. The project uses backend port 5002 and frontend port 5175, so it can run alongside UniTrade (5000) and Prototype (5001). If you want an entirely separate MongoDB server, create a third data directory/start mongod on 27019, then set MONGO_URI accordingly. Do not delete existing databases.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/student_expense_tracker
```

In MongoDB Compass, refresh databases after adding your first expense. Open student_expense_tracker → expenses or budgets. MongoDB creates the database and collections when data is written. Amounts are stored as integer paise (e.g., ₹150.50 is 15050 paise) to avoid floating-point rounding errors; API responses also include amount in rupees.

Expense and budget documents do not store `createdAt` or `updatedAt` timestamps. MongoDB automatically requires `_id` on each document; this identifier is used internally by the app.

### Email reports (optional)

1. In Gmail, turn on 2-Step Verification and create an App Password (if your Google account supports it).
2. Edit backend/.env:
   ```dotenv
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   REPORT_TO=recipient@example.com
   ```
3. Replace the example values with your real values. Never commit .env or share your App Password.
4. Restart the backend. In Reports, click Send report.

If SMTP isn't configured the send button is disabled. The application sends only when you click Send report; it doesn't automatically email you. The SMTP provider must accept the message; acceptance is not a guarantee of delivery.

## Example Postman requests

Import Spendwise.postman_collection.json into Postman and run folders in order; a successful create stores its ID for detail, update and delete. Default base URL is http://127.0.0.1:5002.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Check connection |
| GET | /api/expenses | Retrieve all expenses |
| GET | /api/expenses?month=2026-12 | Retrieve selected month |
| GET | /api/expenses/:id | Get one expense |
| POST | /api/expenses | Create expense |
| PUT | /api/expenses/:id | Replace editable fields |
| DELETE | /api/expenses/:id | Delete expense |
| GET | /api/budgets/:month | Load monthly budget |
| PUT | /api/budgets/:month | Set budget |
| GET | /api/reports/status | Check SMTP setup |
| POST | /api/reports/email | Send report to configured REPORT_TO |

POST /api/expenses accepts application/json:
```json
{
  "title": "Lunch",
  "amount": 120,
  "category": "Food & Dining",
  "date": "2026-12-22",
  "paymentMethod": "UPI",
  "notes": "College cafeteria"
}
```
Send the expense fields as JSON for POST and PUT. Use the MongoDB `_id` returned from POST in detail, update and delete requests.

### How the project works

React uses useState for form fields and useEffect to fetch a month's expenses. When Add expense is clicked, it sends a JSON POST request. Vite forwards it to Express, which validates the data and creates an Expense document in MongoDB. The server returns JSON. React reloads the data and updates totals, charts and table. The same flow applies for editing and deletion. Nodemailer reads credentials from .env and sends the selected month's report through SMTP.

## Testing and production build
```powershell
npm test
npm run build
npm start
```
The production build is served by Express at http://127.0.0.1:5002. Stop the dev servers first to avoid port conflicts.

## Troubleshooting
- Database unavailable: start MongoDB Community Server; verify MONGO_URI and backend logs.
- Port already in use: stop the conflicting server. The Vite proxy expects backend port 5002 by default.
- Cannot POST /api: send the request to /api/expenses, not /api.
- Database not visible in Compass: add an expense or set a budget, then refresh the list.
- Not sending email: configure SMTP and REPORT_TO, restart the server, and use an App Password, not your account password.

## Scope and security
This is a local, single-user college project. It deliberately has no login or user isolation and is bound to localhost by default. Do not deploy it to a public server or store other people's financial data without implementing authentication, authorization, HTTPS and further security controls. Demo seed data is fictional.
