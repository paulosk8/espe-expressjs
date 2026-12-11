// REPOSITORIO de usuarios · PostgreSQL con Prisma
const prisma = require("../db/prisma");

const create = (data) => prisma.user.create({ data });

const findByEmail = (email) => prisma.user.findUnique({ where: { email } });

module.exports = { create, findByEmail };
