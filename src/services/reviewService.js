const mongoose = require("mongoose");
const prisma = require("../db/prisma");
const Review = require("../models/review");

const httpError = (statusCode, message) => {
  return Object.assign(new Error(message), { statusCode });
};
const createReviewService = async (
  userId,
  { appointmentId, rating, comment, tags },
) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: Number(appointmentId) },
    include: { user: { select: { name: true } } },
  });
  if (!appointment) throw httpError(404, "La cita no existe");
  if (appointment.userId !== userId)
    throw httpError(403, "La cita no esta asignada a ti");
  if (!appointment.specialtyId)
    throw httpError(409, "La cita no tiene especialidad");

  return Review.create({
    appointmentId: appointment.id,
    userId,
    patientName: appointment.user.name,
    specialty: appointment.specialtyId, // el String de Postgres vuelve a ser ObjectId
    rating,
    comment,
    tags,
  });
};

module.exports = { createReviewService };
