const authRouter = require("../../routes/auth.js");
const User = require("../../models/User");
const bcrytp = require("bcrypt");
const jsonwebtoken = require("jsonwebtoken");
const express = require("express");
/*
mockujesz User i bcrypt

POST /api/auth/login
[ ] zły email → 400
[ ] brak hasła → 400
[ ] user nie istnieje → 404
[ ] złe hasło → 401
[ ] OK → 200 + token w odpowiedzi
[ ] wyjątek z bazy → 500
POST /api/auth/register
[ ] walidacja → 400
[ ] email zajęty → 409
[ ] OK → 201; sprawdź, że w odpowiedzi nie ma passwordHash
PUT (profil i zmiana hasła — sprawdź ścieżki w routes/auth.js)
[ ] bez tokena → 401
[ ] 404 / 409 / 401 zgodnie z kodem
[ ] OK
*/

const app = express();
app.use(express.json());
app.use("/api/auth", authRouter);

beforeEach(() => jest.clearAllMocks());

test("POST /api/auth/login ze zlym emailem zwraca 400", async () => {
  const response = await app
    .post("/login")
    .send({ body: { email: "invalid-email", password: "password123" } });

  expect(response.status).toBe(400);
  expect(response.body.error).toContain("Niepoprawny format email");
});
