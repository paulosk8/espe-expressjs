const appointmentRepository = require("../repositories/appointmentRepository");
const reviewRepository = require("../repositories/reviewRepository");

const httpError = (statusCode, message) => {
  return Object.assign(new Error(message), { statusCode });
};
const createReviewService = async (
  userId,
  { appointmentId, rating, comment, tags },
) => {
  const appointment =
    await appointmentRepository.findByIdWithPatient(appointmentId);
  if (!appointment) throw httpError(404, "La cita no existe");
  if (appointment.userId !== userId)
    throw httpError(403, "La cita no esta asignada a ti");
  if (!appointment.specialtyId)
    throw httpError(409, "La cita no tiene especialidad");
  if (await reviewRepository.findByAppointment(appointment.id))
    throw httpError(409, "Esta cita ya tiene una reseña");

  return reviewRepository.create({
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
