// REPOSITORIO de bloques de horario · PostgreSQL con Prisma
const prisma = require("../db/prisma");

const create = (data) => prisma.timeBlock.create({ data });

module.exports = { create };
