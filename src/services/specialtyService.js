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
  "label", // virtual con setter: reparte "ABC-01 - Nombre" en code y name
];

// 400 si el área no está en el enum del modelo (evita respuestas vacías engañosas)
const checkArea = (area) => {
  if (area !== undefined && !specialtyRepository.isValidArea(area)) {
    throw Object.assign(
      new Error(
        `El área ${area} no es válida. Valores permitidos: ${specialtyRepository.AREAS.join(", ")}`,
      ),
      { statusCode: 400 },
    );
  }
};

const createSpecialtyService = async (data) => {
  return await specialtyRepository.create(data);
};

const listSpecialtiesService = async ({ q, area } = {}) => {
  checkArea(area);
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

// Mismas reglas que deleteSpecialtyService, pero para todas las especialidades del área
const deleteByAreaService = async (area) => {
  checkArea(area);
  const specialties = await specialtyRepository.search({ area }, "_id");
  const ids = specialties.map((s) => s._id.toString()); // en Postgres specialtyId es String
  if (ids.length === 0) return { acknowledged: true, deletedCount: 0 };

  const inUse = await appointmentRepository.countBySpecialties(ids);
  if (inUse > 0) {
    throw Object.assign(
      new Error(
        `No se puede eliminar el área ${area}: sus especialidades tienen ${inUse} citas asociadas`,
      ),
      { statusCode: 409 },
    );
  }
  const result = await specialtyRepository.deleteByArea(area);
  await reviewRepository.deleteBySpecialties(ids);
  return result;
};

module.exports = {
  createSpecialtyService,
  listSpecialtiesService,
  getSpecialtiesService,
  updateSpecialtyService,
  deleteSpecialtyService,
  deleteByAreaService,
};
