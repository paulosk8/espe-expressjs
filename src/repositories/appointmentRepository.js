// REPOSITORIO de citas · PostgreSQL con Prisma. Único archivo que usa prisma.appointment.
const prisma = require("../db/prisma");

const toId = (id) => parseInt(id, 10);

const findById = (id) =>
  prisma.appointment.findUnique({ where: { id: toId(id) } });

// Para las reseñas: la cita con el nombre del paciente
const findByIdWithPatient = (id) =>
  prisma.appointment.findUnique({
    where: { id: toId(id) },
    include: { user: { select: { name: true } } },
  });

const findByUser = (userId) =>
  prisma.appointment.findMany({
    where: { userId: toId(userId) },
    include: { timeBlock: true },
  });

const findAllWithDetails = () =>
  prisma.appointment.findMany({ include: { user: true, timeBlock: true } });

// ¿Otra cita ocupa esa fecha y bloque? excludeId deja fuera la cita que se está editando
const findConflict = ({ date, timeBlockId, excludeId }) =>
  prisma.appointment.findFirst({
    where: {
      date,
      timeBlockId,
      ...(excludeId !== undefined && { id: { not: toId(excludeId) } }),
    },
  });

const countBySpecialty = (specialtyId) =>
  prisma.appointment.count({ where: { specialtyId } });

// Citas de varias especialidades en UNA consulta (IN): para borrar por área
const countBySpecialties = (specialtyIds) =>
  prisma.appointment.count({ where: { specialtyId: { in: specialtyIds } } });

const create = (data) => prisma.appointment.create({ data });

const update = (id, data) =>
  prisma.appointment.update({ where: { id: toId(id) }, data });

const remove = (id) => prisma.appointment.delete({ where: { id: toId(id) } });

module.exports = {
  findById,
  findByIdWithPatient,
  findByUser,
  findAllWithDetails,
  findConflict,
  countBySpecialty,
  countBySpecialties,
  create,
  update,
  remove,
};
