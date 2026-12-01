const { randomBytes, scryptSync } = require("node:crypto");

function hashPassword(password) {
    // le sel est une suite de 16octets aléatoires pour éviter que les mot de passe
    // soit retrouvable avec des dictionnaire de mot de passe hashé
    const salt = randomBytes(16);

    // le mot de passe est transformé via un algorithme (scrypt)
    // qui va donner un résultat binaire de 64 octet grâce au sel
    const passwordHash = scryptSync(password, salt, 64);

    // un mot de passe en clair devient un mot de passe hashé sous cette forme:
    // <algo>$<sel>$<mot de passe hashé>
    // on let met en hexadecimal car on peut pas représenter directement
    // des binaires sous forme de texte et donc stockable en bdd
    return `scrypt$${salt.toString("hex")}$${passwordHash.toString("hex")}`;
}

module.exports = hashPassword;