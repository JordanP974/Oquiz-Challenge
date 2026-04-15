const arr = [3, 7, 11, 42, 2];

console.log(
  arr.reduce((acc, value, index, array) => {
    return acc + value;
  }, 0),
);

const results = [
  { _id: "warn", count: 3 },
  { _id: "http", count: 6 },
];

console.log(
  results.reduce((acc, value) => {
    acc["http"] = 6;
    return acc;
  }, {}),
);
/*
const obj = { name: "sébastien" };

const index = 0;
arr[index];


const prop = "name"

obj[prop] <-> obj.name

const newProp = "age"
const age = 30

obj["age"] = age <-> obj.age = 30

obj.newProp = age

*/
