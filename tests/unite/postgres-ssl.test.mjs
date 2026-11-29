import assert from "node:assert/strict";
import { test } from "node:test";
import { connexionPostgresSecurisee, optionTlsPostgres } from "../../scripts/_commun.mjs";

test("PostgreSQL distant : certificat et hôte TLS doivent être vérifiés", () => {
  const config = connexionPostgresSecurisee("postgresql://test:secret@db.example.org:5432/postgres?sslmode=disable&ssl=false");
  assert.deepEqual(config.ssl, { rejectUnauthorized: true });
  assert.equal(new URL(config.connectionString).searchParams.has("sslmode"), false);
  assert.equal(new URL(config.connectionString).searchParams.has("ssl"), false);
});

test("PostgreSQL de développement local : connexion sans TLS possible", () => {
  const config = connexionPostgresSecurisee("postgresql://test:secret@localhost:5432/postgres");
  assert.equal(config.ssl, false);
  assert.equal(optionTlsPostgres("127.0.0.1"), false);
});

test("PostgreSQL : un paramètre host ne contourne pas le TLS", () => {
  assert.throws(
    () => connexionPostgresSecurisee("postgresql://test:secret@localhost/postgres?host=db.example.org"),
    /deux hôtes/,
  );
});
