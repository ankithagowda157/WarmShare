# WarmShare — Share Warmth This Winter

A full-stack donation coordination app connecting shelters/NGOs with donors.

## Technology
- Frontend: React + Vite + Axios + Lucide icons
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- API base URL: `http://localhost:5000/api`

## Features
- Shelter can create item requests with quantity, location and urgency.
- Urgent requests are sorted first.
- Donors can pledge items against an open request.
- The API reserves pledged quantities immediately and prevents over-pledging.
- Donors can mark pledges as delivered.
- Request cards and dashboard statistics update from MongoDB.

## Requirements
Install Node.js (LTS) and MongoDB Community Server, or create a MongoDB Atlas database.

## 1. Start the backend
Open a terminal:
```bash
cd WarmShare/Backend
npm install
```
Copy `.env.example` to `.env` and edit `MONGO_URI` if needed.
For local MongoDB, use:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/warmshare
CLIENT_URL=http://localhost:5173
```
Start:
```bash
npm run dev
```
If you do not have nodemon, use `npm start`.

## 2. Start the frontend
Open a second terminal:
```bash
cd WarmShare/Frontend
npm install
```
Copy `.env.example` to `.env` (the default API URL is already correct).
Start:
```bash
npm run dev
```
Open **http://localhost:5173**.

## 3. Test the API in Postman
Use `Content-Type: application/json`.

### Create a shelter request
`POST http://localhost:5000/api/requests`
```json
{
  "shelterName": "Hope Community Shelter",
  "contactName": "Bhavani",
  "location": "Mandya, Karnataka",
  "item": "Blankets",
  "description": "Blankets for families staying at the shelter.",
  "quantityNeeded": 20,
  "urgent": true
}
```

### Get all requests
`GET http://localhost:5000/api/requests`

### Create a donor pledge
`POST http://localhost:5000/api/donations`
```json
{
  "requestId": "PASTE_REQUEST_ID_HERE",
  "donorName": "Ananya",
  "phone": "9876543210",
  "quantity": 5
}
```

### Get all donations
`GET http://localhost:5000/api/donations`

### Mark a donation delivered
`PATCH http://localhost:5000/api/donations/PASTE_DONATION_ID_HERE/deliver`

### Get one request and its donations
`GET http://localhost:5000/api/requests/PASTE_REQUEST_ID_HERE`

## Important database note
The pledge endpoint uses a MongoDB transaction to safely reserve quantities. MongoDB transactions require a replica set. MongoDB Atlas supports this. For a local MongoDB server, configure a single-node replica set (for example `rs.initiate()` in mongosh) before using pledge creation. If you use a standalone local MongoDB server, transactions will fail; use Atlas or enable a replica set.

## Suggested demo flow
1. Open the Shelter page and create an urgent request for 20 blankets.
2. Open Find help and see the request at the top.
3. Pledge 5 blankets as a donor.
4. See the remaining quantity become 15 and the request progress update.
5. Open Track donations and mark the pledge as delivered.
6. See the delivered status and dashboard totals update.

## Folder structure
```text
WarmShare/
  Backend/
    models/
    routes/
    server.js
    .env.example
  Frontend/
    src/
      App.jsx
      main.jsx
      style.css
    index.html
    vite.config.js
    .env.example
  README.md
```

This is a hackathon/demo starter. For real deployment, add user authentication, verified NGO accounts, donor privacy controls, input rate limiting, audit logs and secure delivery confirmation.
