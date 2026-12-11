// REPOSITORIO de especialidades · MongoDB
// Es el ÚNICO archivo que usa el modelo Specialty. El servicio pide datos con estas funciones
// y no sabe si responde MongoDB, PostgreSQL u otra base.
const { isObjectIdOrHexString } = require("mongoose");
const Specialty = require("../models/specialty");

// Escapa los caracteres especiales para buscar el texto literal (evita 500 con "(" y ReDoS)
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Áreas válidas: se leen del enum del modelo para no repetir la lista
const AREAS = Specialty.schema.path("area").enumValues;
const isValidArea = (area) => AREAS.includes(area);

const create = (data) => Specialty.create(data);

// Búsqueda por nombre (regex sin mayúsculas) y área, con proyección
const search = ({ name, area } = {}, fields = "-__v") => {
  const filter = {};
  if (name) filter.name = { $regex: escapeRegex(String(name)), $options: "i" };
  if (area) filter.area = area;
  return Specialty.find(filter).select(fields);
};

const findById = (id, { withNotes = false } = {}) => {
  const query = Specialty.findById(id);
  return withNotes ? query.select("+internalNotes") : query; // "+" fuerza un select:false
};

// Varias especialidades en UNA consulta ($in): evita N+1
const findByIds = (ids, fields) =>
  Specialty.find({ _id: { $in: ids } }).select(fields);

// ¿El texto tiene formato de _id de MongoDB? (24 caracteres hexadecimales)
const isValidId = (id) => isObjectIdOrHexString(id);

const existsById = async (id) =>
  isValidId(id) && Boolean(await Specialty.exists({ _id: id }));

// Forma 3: cambiar el documento y save() → valida y ejecuta pre("validate")
const update = (specialty, changes) => {
  specialty.set(changes);
  return specialty.save();
};

// Forma 2 y forma 1 (un campo, sin middleware de documento)
const updateDuration = (id, durationMinutes) =>
  Specialty.findByIdAndUpdate(
    id,
    { durationMinutes },
    { returnDocument: "after", runValidators: true },
  );

const updateDurationByArea = (area, durationMinutes) =>
  Specialty.updateMany({ area }, { durationMinutes }, { runValidators: true });

const deleteById = (id) => Specialty.findByIdAndDelete(id);

const deleteByArea = (area) => Specialty.deleteMany({ area });

module.exports = {
  AREAS,
  isValidArea,
  create,
  search,
  findById,
  findByIds,
  isValidId,
  existsById,
  update,
  updateDuration,
  updateDurationByArea,
  deleteById,
  deleteByArea,
};
