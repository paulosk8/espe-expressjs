// REPOSITORIO de reseñas · MongoDB
// Es el ÚNICO archivo que usa el modelo Review. El servicio pide datos con estas funciones
// y no sabe si responde MongoDB, PostgreSQL u otra base.
const Review = require("../models/review");

const create = (data) => Review.create(data);

// Una reseña por cita (appointmentId es único): sirve para responder 409 antes de crear
const findByAppointment = (appointmentId) =>
  Review.findOne({ appointmentId: Number(appointmentId) });

// Reseñas de una especialidad, las más nuevas primero (usa el índice { specialty: 1, createdAt: -1 })
const findBySpecialty = (specialtyId, fields = "-__v") =>
  Review.find({ specialty: specialtyId }).sort({ createdAt: -1 }).select(fields);

// Al borrar una especialidad se borran sus reseñas (no quedan huérfanas)
const deleteBySpecialty = (specialtyId) =>
  Review.deleteMany({ specialty: specialtyId });

// Igual, pero para varias especialidades a la vez (borrado por área)
const deleteBySpecialties = (specialtyIds) =>
  Review.deleteMany({ specialty: { $in: specialtyIds } });

module.exports = {
  create,
  findByAppointment,
  findBySpecialty,
  deleteBySpecialty,
  deleteBySpecialties,
};
