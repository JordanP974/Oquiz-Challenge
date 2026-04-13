function randomPromise() {
  return new Promise((resolve, reject) => {
    const random = Math.random();
    if (random > 0.5) {
      resolve(`✅ Résolu, le nombre est ${random}`);
    } else {
      reject(`❌ Rejeté, le nombre est ${random}`);
    }
  });
}

/*
randomPromise()
  .then(msg => console.log(msg))
  .catch(err => console.log(err));
*/

const message = await randomPromise();
console.log(message);
