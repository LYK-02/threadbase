// Part 1: Event loop order (sync -> microtask -> task)
console.log("1: sync start");
Promise.resolve().then(() => console.log("3: microtask (Promise.then)"));
setTimeout(() => console.log("4: task (setTimeout 0)"), 0);
console.log("2: sync end");

// Helper: simulates an async I/O task (like a DB query)
function delay(ms, label) {
  return new Promise((resolve) => setTimeout(() => resolve(label), ms));
}

// Part 2: Sequential await vs Promise.all
async function run() {
  console.time("sequential");
  await delay(100, "a");
  await delay(100, "b");
  await delay(100, "c");
  console.timeEnd("sequential");

  console.time("parallel");
  await Promise.all([delay(100, "a"), delay(100, "b"), delay(100, "c")]);
  console.timeEnd("parallel");
}

run();
