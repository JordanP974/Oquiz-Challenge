const obj = {
  name: "Gandalf",
  race: "Istari",
  job: "magician",
  age: 2000,
};

const { name, ...others } = obj;

console.log(name);
console.log(others);

const arr = [12, "bob", true, "j'aime le chocolat et le rhum"];

const [, firstname, ...meta] = arr;

console.log(firstname);
console.log(meta);

console.log(arr);
