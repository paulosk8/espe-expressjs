const appointmentRepository = require("../repositories/appointmentRepository");
const specialtyRepository = require("../repositories/specialtyRepository");

exports.getUserAppointments = async (userId) => {
  try {
    const appointmets = await appointmentRepository.findByUser(userId);

    // Traer los detalles de las especialidades asociadas a las citas
    const ids = [
      ...new Set(
        appointmets
          .map((appointment) => appointment.specialtyId)
          .filter(Boolean),
      ),
    ];
    const specialties = await specialtyRepository.findByIds(
      ids,
      "name code durationMinutes",
    );

    const byId = new Map(
      specialties.map((specialty) => [specialty._id.toString(), specialty]),
    );

    return appointmets.map((appointment) => ({
      ...appointment,
      specialty: byId.get(appointment.specialtyId) || null,
    }));
  } catch (error) {
    throw new Error("Error al obtener el historial de citas");
  }
};
