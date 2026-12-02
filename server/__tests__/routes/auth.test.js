const authRouter = require("../../routes/auth.js");
const User = require("../../models/User");
const bcrypt = require("bcrypt");
const express = require("express");
const request = require("supertest");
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

jest.mock("../../models/User"); // model User: żaden test nie może dotknąć prawdziwej bazy
jest.mock("bcrypt"); // bcrypt: przyda się w teście "złe hasło → 401"

beforeEach(() => jest.clearAllMocks());

// app jak w liniach 26–28

beforeEach(() => jest.clearAllMocks());

test("POST /api/auth/login ze złym emailem zwraca 404", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "password123" });

  expect(response.status).toBe(404);
  expect(response.body.error).toContain("Użytkownik nie istnieje");
  expect(User.findOne).toHaveBeenCalledWith({ email: "test@example.com" }); // walidacja ma zatrzymać żądanie PRZED bazą
});
