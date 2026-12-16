// Runs the Cloud Function against in-memory stand-ins: node --test functions/test
const test = require("node:test");
const assert = require("node:assert");
const Module = require("node:module");

const sent = [];
const updates = [];
let failWith = null;
let users = {};

const firestore = () => ({
  collection: () => ({
    doc: (id) => ({
      get: async () => ({
        exists: id in users,
        data: () => users[id],
        ref: {update: async (change) => updates.push([id, change])},
      }),
    }),
  }),
});
firestore.FieldValue = {delete: () => "DELETE"};

const admin = {
  initializeApp: () => {},
  firestore,
  messaging: () => ({
    send: async (message) => {
      if (failWith) throw Object.assign(new Error("failed"), {code: failWith});
      sent.push(message);
      return "message-id";
    },
  }),
};
const functions = {firestore: {document: () => ({onCreate: (handler) => handler})}};

const load = Module._load;
Module._load = function(request, ...rest) {
  if (request === "firebase-admin") return admin;
  if (request === "firebase-functions/v1") return functions;
  return load.call(this, request, ...rest);
};
const {sendChatNotification} = require("../index.js");

const run = () => sendChatNotification(
    {data: () => ({receiverId: "b", senderId: "a", text: "hello"})},
    {params: {chatId: "a_b"}},
);

test.beforeEach(() => {
  sent.length = 0;
  updates.length = 0;
  failWith = null;
  users = {a: {name: "Sender"}, b: {fcmToken: "device-token"}};
});

test("sends the message to the receiver's device", async () => {
  await run();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].token, "device-token");
  assert.deepEqual(sent[0].notification, {title: "Sender", body: "hello"});
  assert.equal(sent[0].data.chatId, "a_b");
});

test("does nothing without a device token", async () => {
  users.b = {};
  await run();
  assert.equal(sent.length, 0);
});

test("forgets a token that is no longer registered", async () => {
  failWith = "messaging/registration-token-not-registered";
  await run();
  assert.deepEqual(updates, [["b", {fcmToken: "DELETE"}]]);
});
