import assert from "node:assert";
import { describe, it } from "node:test";
import { isValidPassword } from "./validators.ts";

//description du context de la fabrication du test unitaire
describe("isValidPassword", () => {
   it("should return true when the password meets the requirements", () => {
    // Arrange : mise en place des données necessaire au test
    const password = "MonSuperP4ssw0rd";

    // Act : exécution de la fonction à tester
    const result = isValidPassword(password);

    // Assert : vérification du bon fonctionnement
    assert.ok(result); // Equivalent : assert.strictEqual(result, true);
  });
 
  it("shout return false when password is too short"), () => {
    //Arrange : mise en place des données necessaire au test
    const password = "To4@ta" 
    //Act  : exécution de la fonction à tester
    const result = isValidPassword(password);
    //Assert  : vérification du bon fonctionnement
    assert.strictEqual(result, false); // Equivalence
 }

 

});