// Run: node --test src/lib/payments-core.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Db } from "mongodb";
import { activateOrderIn } from "./payments-core.ts";

type Doc = Record<string, unknown>;

/** Minimal in-memory stand-in for the two Mongo calls activateOrderIn makes (equality filters, $set). */
function fakeDb(collections: Record<string, Doc[]>) {
  const matches = (doc: Doc, filter: Doc) => Object.entries(filter).every(([k, v]) => doc[k] === v);
  const db = {
    collection: (name: string) => ({
      async findOneAndUpdate(filter: Doc, update: { $set: Doc }) {
        const doc = collections[name].find((d) => matches(d, filter));
        if (!doc) return null;
        Object.assign(doc, update.$set);
        return doc;
      },
      async updateOne(filter: Doc, update: { $set: Doc }) {
        const doc = collections[name].find((d) => matches(d, filter));
        if (doc) Object.assign(doc, update.$set);
        return { matchedCount: doc ? 1 : 0 };
      },
    }),
  };
  return db as unknown as Db;
}

function setup(order: Doc = {}) {
  const data = {
    orders: [{ tran_id: "T1", email: "a@x.com", planId: "premium", amount: 199, status: "PENDING", paymentGateway: "stripe", ...order }],
    users: [{ email: "a@x.com", plan: "Free", credits: 5 }],
  };
  return { data, db: fakeDb(data) };
}

test("matching payment completes the order and upgrades the user", async () => {
  const { data, db } = setup();
  const order = await activateOrderIn(db, "T1", { paymentGateway: "stripe", amount: 199 }, { stripePaymentIntentId: "pi_1" });
  assert.ok(order);
  assert.equal(data.orders[0].status, "COMPLETED");
  assert.equal(data.orders[0].stripePaymentIntentId, "pi_1");
  assert.equal(data.users[0].plan, "Premium");
  assert.equal(data.users[0].credits, 50);
});

test("duplicate or concurrent callbacks apply only once", async () => {
  const { db } = setup();
  const results = await Promise.all([
    activateOrderIn(db, "T1", { amount: 199 }, {}),
    activateOrderIn(db, "T1", { amount: 199 }, {}),
  ]);
  assert.equal(results.filter(Boolean).length, 1);
});

test("wrong amount (e.g. premium payment used for institute order) is rejected", async () => {
  const { data, db } = setup({ planId: "institute", amount: 999 });
  const order = await activateOrderIn(db, "T1", { paymentGateway: "stripe", amount: 199 }, {});
  assert.equal(order, null);
  assert.equal(data.orders[0].status, "PENDING");
  assert.equal(data.users[0].plan, "Free");
});

test("wrong gateway or unknown order is rejected", async () => {
  const { data, db } = setup();
  assert.equal(await activateOrderIn(db, "T1", { paymentGateway: "bkash", amount: 199 }, {}), null);
  assert.equal(await activateOrderIn(db, "NOPE", { amount: 199 }, {}), null);
  assert.equal(data.users[0].plan, "Free");
});
