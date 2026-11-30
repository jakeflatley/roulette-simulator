"use strict";

/* =========================================================
   A tiny test runner – no libraries needed.
     test("name", () => { ... })   registers a test
     assert(condition, message)    fails the test if condition is false
     assertEqual(actual, expected) fails the test if they differ
   runTests() runs them all and shows the results on the page and in
   the browser console.
   ========================================================= */

const registeredTests = [];

function test(name, fn) {
  registeredTests.push({ name, fn });
}

function assert(condition, message = "assertion failed") {
  if (!condition) throw new Error(message);
}

function assertEqual(actual, expected, message = "") {
  const same = JSON.stringify(actual) === JSON.stringify(expected);
  if (!same) {
    throw new Error(`${message ? message + ": " : ""}expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function runTests() {
  const list = document.getElementById("results");
  let passed = 0;

  registeredTests.forEach(({ name, fn }) => {
    const li = document.createElement("li");
    try {
      fn();
      passed += 1;
      li.className = "pass";
      li.textContent = `✔ ${name}`;
      console.log(`✔ ${name}`);
    } catch (error) {
      li.className = "fail";
      li.textContent = `✘ ${name}`;
      const detail = document.createElement("span");
      detail.className = "error";
      detail.textContent = error.message;
      li.appendChild(detail);
      console.error(`✘ ${name}\n  ${error.message}`);
    }
    list.appendChild(li);
  });

  const failed = registeredTests.length - passed;
  const summary = document.getElementById("summary");
  summary.textContent = failed === 0
    ? `All ${passed} tests passed.`
    : `${failed} of ${registeredTests.length} tests failed.`;
  summary.className = failed === 0 ? "pass" : "fail";
}
