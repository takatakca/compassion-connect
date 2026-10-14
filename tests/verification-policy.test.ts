import test from "node:test";
import assert from "node:assert/strict";
import { isScopedVerificationPath, isValidVerificationMime, isValidVerificationFileSize, normalizeVerificationMime } from "../src/lib/verification-policy";

const user = "a78d9042-5175-4c40-a1a4-1b30d4ddaa6c";
const request = "154bbb03-fbf3-4396-897c-6235d577ec56";
const other = "2175d872-1a5d-4d31-93a8-75cad7c84812";

test("verification evidence belongs to exact authenticated user and request", () => {
  assert.equal(isScopedVerificationPath(`${user}/${request}/1737-id-front.pdf`, user, request), true);
  assert.equal(isScopedVerificationPath(`${other}/${request}/1737-id-front.pdf`, user, request), false);
  assert.equal(isScopedVerificationPath(`${user}/${other}/1737-id-front.pdf`, user, request), false);
  assert.equal(isScopedVerificationPath(`${user}/${request}/../../secret.pdf`, user, request), false);
  assert.equal(isScopedVerificationPath(`${user}/${request}/subfolder/evidence.pdf`, user, request), false);
  assert.equal(isScopedVerificationPath(`${user}/${request}/..\\secret.pdf`, user, request), false);
  assert.equal(isScopedVerificationPath(`${user}/${request}/.`, user, request), false);
});

test("verification files are limited to supported types and 10MB", () => {
  for (const mime of ["image/jpeg", "image/jpg", "image/png", "application/pdf"]) {
    assert.equal(isValidVerificationMime(mime), true);
  }
  for (const mime of ["text/html", "image/svg+xml", "application/x-msdownload"]) {
    assert.equal(isValidVerificationMime(mime), false);
  }
  assert.equal(isValidVerificationFileSize(1), true);
  assert.equal(isValidVerificationFileSize(10 * 1024 * 1024), true);
  assert.equal(isValidVerificationFileSize(10 * 1024 * 1024 + 1), false);
  assert.equal(isValidVerificationFileSize(0), false);
  assert.equal(isValidVerificationFileSize(123.1), false);
});

test("stored MIME metadata must match declared type, including JPEG alias", () => {
  assert.equal(normalizeVerificationMime("image/JPG"), "image/jpeg");
  assert.equal(normalizeVerificationMime("image/jpeg; charset=binary"), "image/jpeg");
  assert.equal(isValidVerificationMime("text/html"), false);
  assert.notEqual(normalizeVerificationMime("image/png"), normalizeVerificationMime("image/jpeg"));
});
