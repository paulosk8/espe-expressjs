const appointmentRepository = require("../repositories/appointmentRepository");
const specialtyRepository = require("../repositories/specialtyRepository");

const checkSpecialty = async (specialtyId) => {
  if (specialtyId == undefined) return;
  // existsById valida el formato del _id y que exista en MongoDB
  if (!(await specialtyRepository.existsById(specialtyId))) {
    throw new Error("La especialidad no existe");
  }
};

exports.createReservation = async (data) => {
  await checkSpecialty(data.specialtyId);
  const conflict = await appointmentRepository.findConflict({
    date: data.date,
    timeBlockId: data.timeBlockId,
  });
  if (conflict) {
    throw new Error("El horario ya esta ocupado");
  }
  return appointmentRepository.create(data);
};

exports.getReservation = (id) => {
  return appointmentRepository.findById(parseInt(id, 10));
};

exports.updateReservation = async (id, data) => {
  await checkSpecialty(data.specialtyId);
  const conflict = await appointmentRepository.findConflict({
    date: data.date,
    timeBlockId: data.timeBlockId,
    excludeId: parseInt(id, 10),
  });
  if (conflict) {
    throw new Error("El horario ya esta ocupado");
  }
  return appointmentRepository.update(parseInt(id, 10), data);
};

exports.deleteReservation = (id) => {
  return appointmentRepository.remove(parseInt(id, 10));
};
