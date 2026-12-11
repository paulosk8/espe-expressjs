const specialtyRepository = require("../repositories/specialtyRepository");
const appointmentRepository = require("../repositories/appointmentRepository");
const reviewRepository = require("../repositories/reviewRepository");

const UPDATABLE_FIELDS = [
  "name",
  "code",
  "description",
  "area",
  "durationMinutes",
  "contactEmail",
  "info",
  "label",
];

const createSpecialtyService = async (data) => {
  return await specialtyRepository.create(data);
};

const listSpecialtiesService = async ({ q, area } = {}) => {
  // El repositorio escapa q antes de usarlo como regex
  return await specialtyRepository.search({ name: q, area });
};
const getSpecialtiesService = async (id) => {
  return await specialtyRepository.findById(id);
};

const updateSpecialtyService = async (id, data = {}) => {
  const specialty = await specialtyRepository.findById(id);
  if (!specialty) return null;
  for (const field of UPDATABLE_FIELDS) {
    if (data[field] !== undefined) specialty.set(field, data[field]);
  }
  return specialty.save();
};

const deleteSpecialtyService = async (id) => {
  const inUse = await appointmentRepository.countBySpecialty(id);
  if (inUse > 0) {
    throw Object.assign(
      new Error(
        `No se puede eliminar la especialidad que tiene ${inUse} citas asociadas`,
      ),
      { statusCode: 409 },
    );
  }
  const deleted = await specialtyRepository.deleteById(id);
  if (deleted) await reviewRepository.deleteBySpecialty(id);
  return deleted;
};

const deleteByAreaService = async (area) => {
  return specialtyRepository.deleteByArea(area);
};

module.exports = {
  createSpecialtyService,
  listSpecialtiesService,
  getSpecialtiesService,
  updateSpecialtyService,
  deleteSpecialtyService,
  deleteByAreaService,
};
