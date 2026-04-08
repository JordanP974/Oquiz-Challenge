function multiplyBy(num) {
  return function (n) {
    return n * num;
  };
}

const multiplyBy5 = multiplyBy(5);

console.log(multiplyBy5(10));
